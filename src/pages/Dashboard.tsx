import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import CreditCard from '@/components/CreditCard';
import TransactionHistory from '@/components/TransactionHistory';
import { cardData, transactionData } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowDownIcon, ArrowUpIcon, BarChart3Icon, CalendarIcon, PlusCircleIcon, BanknoteIcon, SendIcon, ClockIcon, CheckCircle2Icon, AlertCircleIcon, InfoIcon, Loader2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CreditExtensionDialog from '@/components/CreditExtensionDialog';
import PayDebtDialog from '@/components/PayDebtDialog';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/Sidebar';
import { useSidebar } from '@/contexts/SidebarContext';
import PageHeader from '@/components/PageHeader';
import { UserService } from '@/services/User';
import { RequestCard } from '@/services/RequestCard';
import ThemeBackground from '@/components/ThemeBackground';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PaymentService } from '@/services/Payment';
import { useToast } from '@/hooks/use-toast';
import { useMediaQuery } from '@/hooks/use-media-query';

interface Transaction {
  id: string;
  transaction_date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense' | 'payment';
  category: string;
  balanceAfter: number;
  status: 'pending' | 'verified' | 'rejected';
}

interface CreditCard {
  id: string;
  card_number: string;
  balance: number;
  credit_limit: number;
  debt: number;
  expiry_date: string;
  transactions: Transaction[];
}

const Dashboard = () => {
  const [creditCards, setCreditCards] = useState<any[] | null>(null);
  const [requests, setRequests] = useState<any[] | null>(null);
  const [creditCardData, setCreditCardData] = useState(cardData);
  const [showExtensionDialog, setShowExtensionDialog] = useState(false);
  const [showPayDebtDialog, setShowPayDebtDialog] = useState(false);
  const [showPayConsumptionDialog, setShowPayConsumptionDialog] = useState(false);
  const [payConsumptionAmount, setPayConsumptionAmount] = useState('');
  const [payConsumptionDescription, setPayConsumptionDescription] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [pendingDebt, setPendingDebt] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [activeCard, setActiveCard] = useState<any>(null);
  const { user, logout } = useAuth();
  const { getCards } = UserService();
  const { getRequests, cardRequest } = RequestCard();
  const { payConsumption, createPaymentOrder } = PaymentService();
  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, toggleMobileSidebar } = useSidebar();
  const [isRequesting, setIsRequesting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    if (activeCard) {
      setAvailableBalance(activeCard.balance);
      setPendingDebt(activeCard.debt);
    }
  }, [activeCard]);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        const requiredFields = ['municipality', 'gender', 'date_of_birth', 'address', 'phone_number'];
        const isProfileIncomplete = requiredFields.some(field => !user[field]);
        
        if (isProfileIncomplete) {
          navigate('/profile');
          return;
        }
      }

      setIsLoading(true);
      
      try {
        const [cardsResponse, requestsResponse] = await Promise.all([
          getCards(),
          getRequests()
        ]);
        
        setCreditCards(cardsResponse);
        setRequests(requestsResponse);
        
        if (cardsResponse.length > 0) {
          const firstCard = cardsResponse[0];
          setAvailableBalance(firstCard.balance);
          setPendingDebt(firstCard.debt);          
          setActiveCard(firstCard);
          const formattedTransactions = firstCard.transactions.map((t: any) => ({
            id: t.id,
            transaction_date: t.transaction_date,
            description: t.description,
            amount: parseFloat(t.amount),
            type: t.type,
            category: t.type == 'expense' ? 'Consumo' : 'Abono',
            balanceAfter: firstCard.available_credit,
            status: t.status
          }));
          
          setTransactions(formattedTransactions);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user, navigate]);

  const handleCardRequest = async () => {
    setIsRequesting(true);
    const { success, request } = await cardRequest();
    
    if (success && request) {
      setRequests(prev => prev ? [...prev, request] : [request]);
    }
    setIsRequesting(false);
  };

  const handleRequestExtension = (amount: number) => {
    // Lógica para solicitar extensión
  };

  const handlePayDebt = async (amount: number, reference: string, description: string) => {
    try {
      setIsProcessingPayment(true);
      
      const { success, transaction, updatedCard, message } = await createPaymentOrder(
        amount, 
        reference, 
        description
      );

      if (success && transaction && updatedCard) {
        const newTransaction = {
          id: transaction.id,
          transaction_date: transaction.transaction_date,
          description: description || `Pago de deuda ${reference}`,
          amount: parseFloat(transaction.amount) || amount,
          type: transaction.type,
          category: 'Abono',
          balanceAfter: updatedCard.balance,
          status: 'pending'
        };

        const currentTransactions = Array.isArray(transactions) ? transactions : [];
        const updatedTransactions = [newTransaction, ...currentTransactions];

        setActiveCard(updatedCard);
        setPendingDebt(updatedCard.debt);
        setAvailableBalance(updatedCard.balance);
        setTransactions(updatedTransactions);
        
        setCreditCards(prev => {
          if (!prev) return [updatedCard];
          return prev.map(card => 
            card.id === activeCard?.id ? updatedCard : card
          );
        });

        return { success: true, transaction: newTransaction };
      }

      throw new Error(message || 'Error en el servidor');
    } catch (error) {
      toast.error({
        title: 'Error',
        description: error.message
      });
      return false;
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handlePayConsumption = async () => {
    if (!payConsumptionDescription.trim()) {
      alert('Por favor ingresa una descripción del pago');
      return;
    }

    setIsProcessingPayment(true);
    const amount = parseFloat(payConsumptionAmount);
    
    if (isNaN(amount) || amount <= 0) {
      alert('Ingrese un monto válido');
      setIsProcessingPayment(false);
      return;
    }
    
    const { success, transaction, updatedCard, message } = await payConsumption(amount, payConsumptionDescription);
    if (success) {
        setAvailableBalance(updatedCard.balance);
        const newTransaction = {
            id: transaction.id,
            transaction_date: transaction.transaction_date,
            description: transaction.description,
            amount: parseFloat(transaction.amount),
            type: transaction.type,
            category: 'Consumo',
            balanceAfter: updatedCard.balance,
            status: transaction.status
        };

        setActiveCard(updatedCard);
        setTransactions([newTransaction, ...transactions]);
        
        setCreditCards(creditCards?.map(card => 
            card.id === activeCard.id ? updatedCard : card
        ) || []);

        setShowPayConsumptionDialog(false);
        setPayConsumptionAmount('');
        setPayConsumptionDescription('');
        setIsProcessingPayment(false);

        toast.success({
          title: 'Pago exitoso',
          description: message
        });
    } else {
      toast.error({
        title: 'Error al procesar el pago',
        description: message
      });
    }

    setIsProcessingPayment(false);
  };

  const renderCardContent = () => {
    if (isLoading) {
      return (
        <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
          <Loader2Icon className="h-8 w-8 animate-spin text-blue-500" />
          <p className="text-muted-foreground">Cargando información...</p>
        </div>
      );
    }

    if (activeCard) {
      return (
        <>
          <CreditCard 
            cardNumber={activeCard.card_number}
            cardHolder={user.full_name}
            expiryDate={activeCard.expiry_date}
            balance={activeCard.balance}
            creditLimit={activeCard.credit_limit}
            availableCredit={availableBalance}
            pendingDebt={pendingDebt}
          />

          <div className="flex flex-col sm:flex-row justify-between gap-2 mt-8 px-2">
            <Button 
              onClick={() => setShowExtensionDialog(true)}
              className="flex-1 gap-2"
              variant="outline"
              disabled
            >
              <PlusCircleIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Solicitar Extensión</span>
            </Button>
            <Button 
              onClick={() => setShowPayConsumptionDialog(true)}
              className="flex-1 gap-2 bg-green-600 text-white hover:bg-green-500"
              variant="outline"
              // disabled={availableBalance <= 0}
              disabled={true}
            >
              <BanknoteIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Pagar Consumo</span>
            </Button>
            <Button 
              onClick={() => setShowPayDebtDialog(true)}
              className="flex-1 gap-2"
              variant="default"
              disabled={pendingDebt <= 0}
            >
              <BanknoteIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Pagar Deuda</span>
            </Button>
          </div>
        </>
      );
    }

    if (requests?.length) {
      const pendingRequest = requests.find(req => 
        req.status === 'pending' || req.status === 'PENDING'
      );
      
      if (pendingRequest) {
        return (
          <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
            <div className="flex items-center gap-3 bg-yellow-50 text-yellow-800 px-4 py-3 rounded-lg">
              <ClockIcon className="h-5 w-5 text-yellow-600" />
              <div>
                <h3 className="font-medium">Solicitud en revisión</h3>
                <p className="text-sm">Tu solicitud está siendo procesada</p>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-muted-foreground">
                Fecha de solicitud: {new Date(pendingRequest.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        );
      }

      const rejectedRequest = requests.find(req => req.status === 'rejected' || req.status === 'REJECTED');
      if (rejectedRequest) {
        return (
          <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
            <div className="flex items-center gap-3 bg-red-50 text-red-800 px-4 py-3 rounded-lg">
              <AlertCircleIcon className="h-5 w-5 text-red-600" />
              <div>
                <h3 className="font-medium">Solicitud rechazada</h3>
                <p className="text-sm">{rejectedRequest.rejectionReason || 'No cumples con los requisitos'}</p>
              </div>
            </div>
            
            <Button 
              onClick={cardRequest}
              className="mt-4 bg-green-600 text-white hover:bg-green-500"
              variant="default"
            >
              <SendIcon className="h-4 w-4" />
              Volver a solicitar
            </Button>
          </div>
        );
      }
    }

    return (
      <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
        <div className="flex items-center gap-3 bg-blue-50 text-blue-800 px-4 py-3 rounded-lg">
          <InfoIcon className="h-5 w-5 text-blue-600" />
          <div>
            <h3 className="font-medium">No tienes tarjeta de consumo</h3>
            <p className="text-sm">Solicita tu tarjeta de consumo para empezar a usarla</p>
          </div>
        </div>
        
        <Button 
          onClick={handleCardRequest}
          className="mt-4 bg-green-600 text-white hover:bg-green-500"
          variant="default"
          disabled={isRequesting}
        >
          {isRequesting ? (
            <>
              <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
              Enviando...
            </>
          ) : (
            <>
              <SendIcon className="h-4 w-4" />
              Solicitar tarjeta
            </>
          )}
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar para desktop */}
      {!isMobile && (
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          isMobile={false} 
        />
      )}

      {/* Sidebar para mobile (offcanvas) */}
      {isMobile && isMobileSidebarOpen && (
        <>
          <Sidebar 
            isCollapsed={false} 
            isMobile={true} 
            onClose={toggleMobileSidebar} 
          />
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={toggleMobileSidebar}
          />
        </>
      )}

      <ThemeBackground className="flex flex-col w-full">
        <div className="flex flex-col min-h-[93vh]">
          <PageHeader />

          <div className="w-full mx-auto max-h-[86vh] overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-between mt-2"
            >
              <h1 className="text-2xl font-semibold">Mi Tarjeta de Consumo</h1>
              {user && (
                <p className="text-sm text-gray-600">Hola, {user.full_name}</p>
              )}
              <p className="text-sm text-gray-600">Gestiona tu tarjeta de consumo y movimientos</p>
            </motion.div>

            {renderCardContent()}
            
            {!isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="mt-2 px-2"
              >
                <Tabs defaultValue="transactions" className="w-full min-h-full overflow-y-auto">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="transactions">Movimientos</TabsTrigger>
                    {/* <TabsTrigger value="statistics">Estadísticas</TabsTrigger> */}
                    {/* <TabsTrigger value="calendar">Calendario</TabsTrigger> */}
                  </TabsList>
                  <TabsContent value="transactions" className="mt-4">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex space-x-4">
                        <div className="flex items-center text-sm text-green-600 space-x-1">
                          <ArrowDownIcon className="h-4 w-4" />
                          <span>Ingresos</span>
                        </div>
                        <div className="flex items-center text-sm text-red-600 space-x-1">
                          <ArrowUpIcon className="h-4 w-4" />
                          <span>Gastos</span>
                        </div>
                      </div>
                    </div>
                    
                    <TransactionHistory 
                      transactions={transactions} 
                      creditLimit={activeCard?.credit_limit || 0}
                      key={transactions.length}
                    />
                  </TabsContent>
                  {/* <TabsContent value="statistics" className="flex items-center justify-center h-64 text-muted-foreground">
                    <div className="text-center">
                      <BarChart3Icon className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                      <p>Estadísticas no disponibles en esta versión</p>
                    </div>
                  </TabsContent>
                  <TabsContent value="calendar" className="flex items-center justify-center h-64 text-muted-foreground">
                    <div className="text-center">
                      <CalendarIcon className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                      <p>Calendario no disponible en esta versión</p>
                    </div>
                  </TabsContent> */}
                </Tabs>
              </motion.div>
            )}
          </div>

          {/* Diálogos */}
          <CreditExtensionDialog 
            open={showExtensionDialog} 
            onOpenChange={setShowExtensionDialog}
            creditLimit={creditCardData.creditLimit}
            availableCredit={creditCardData.availableCredit}
            onRequestExtension={handleRequestExtension}
          />
          
          <PayDebtDialog 
            open={showPayDebtDialog} 
            onOpenChange={setShowPayDebtDialog}
            pendingDebt={pendingDebt}
            availableBalance={availableBalance}
            onPayDebt={handlePayDebt}
          />
          
          <Dialog open={showPayConsumptionDialog} onOpenChange={setShowPayConsumptionDialog}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Pagar Consumo</DialogTitle>
                <DialogDescription>
                  Ingresa el monto y la descripción del pago de consumo.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">
                    Monto ($)
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    value={payConsumptionAmount}
                    onChange={(e) => setPayConsumptionAmount(e.target.value)}
                    className="col-span-3"
                    placeholder="Ej: 500.00"
                    min="0"
                    step="0.01"
                    disabled={isProcessingPayment}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Descripción
                  </Label>
                  <Textarea
                    id="description"
                    value={payConsumptionDescription}
                    onChange={(e) => setPayConsumptionDescription(e.target.value)}
                    className="col-span-3"
                    placeholder="Detalla el propósito de este pago (requerido)"
                    required
                    rows={3}
                    disabled={isProcessingPayment}
                  />
                </div>
                {availableBalance < parseFloat(payConsumptionAmount) && (
                  <div className="text-red-500 text-sm mt-2">
                    Advertencia: El monto excede tu saldo disponible
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setShowPayConsumptionDialog(false)}
                  disabled={isProcessingPayment}
                >
                  Cancelar
                </Button>
                <Button 
                  type="button"
                  onClick={handlePayConsumption}
                  disabled={!payConsumptionAmount || !payConsumptionDescription.trim() || isProcessingPayment}
                >
                  {isProcessingPayment ? (
                    <>
                      <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
                      Procesando...
                    </>
                  ) : 'Confirmar Pago'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </ThemeBackground>
    </div>
  );
};

export default Dashboard;