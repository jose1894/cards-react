import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import CreditCard from '@/components/CreditCard';
import TransactionHistory from '@/components/TransactionHistory';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowDownIcon, 
  ArrowUpIcon, 
  BanknoteIcon, 
  PlusCircleIcon,
  SendIcon,
  ClockIcon,
  CheckCircle2Icon,
  AlertCircleIcon,
  InfoIcon,
  Loader2Icon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import CreditExtensionDialog from '@/components/CreditExtensionDialog';
import PayDebtDialog from '@/components/PayDebtDialog';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/Sidebar';
import { useSidebar } from '@/contexts/SidebarContext';
import PageHeader from '@/components/PageHeader';
import { RequestCard } from '@/services/RequestCard';
import ThemeBackground from '@/components/ThemeBackground';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PaymentService } from '@/services/Payment';
import { useToast } from '@/hooks/use-toast';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useCard } from '@/contexts/CardContext';
import { ScheduledPaymentsService, type ScheduledPayment } from '@/services/ScheduledPaymentsService.tsx';
import { PaymentRecordService, type PaymentRecord } from '@/services/PaymentRecordService.tsx';
import PaymentHistory from '@/components/PaymentHistory.tsx';

const Dashboard = () => {
  const { activeCard, cards, loading: cardsLoading, refreshCards } = useCard();
  const [showExtensionDialog, setShowExtensionDialog] = useState(false);
  const [showPayDebtDialog, setShowPayDebtDialog] = useState(false);
  const [showPayConsumptionDialog, setShowPayConsumptionDialog] = useState(false);
  const [payConsumptionAmount, setPayConsumptionAmount] = useState('');
  const [payConsumptionDescription, setPayConsumptionDescription] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [pendingDebt, setPendingDebt] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [requests, setRequests] = useState(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const [scheduledPayments, setScheduledPayments] = useState<ScheduledPayment[]>([]);
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<ScheduledPayment | null>(null);
  const { user, logout } = useAuth();
  const { getRequests, cardRequest } = RequestCard();
  const { payConsumption, createPaymentOrder } = PaymentService();
  const { getScheduledPayments, payScheduledPayment } = ScheduledPaymentsService();
  const { getPaymentRecords } = PaymentRecordService();
  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, toggleMobileSidebar } = useSidebar();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    if (activeCard) {
      setAvailableBalance(activeCard.balance);
      setPendingDebt(activeCard.debt);
      setTransactions(activeCard.transactions.map((t: any) => ({
        id: t.id,
        transaction_date: t.transaction_date,
        description: t.description,
        amount: parseFloat(t.amount),
        type: t.type,
        category: t.type === 'expense' ? 'Consumo' : 'Abono',
        balanceAfter: activeCard.balance,
        status: t.status
      })));

      const fetchCardData = async () => {
        setLoadingPayments(true);
        try {
          const [payments, records] = await Promise.all([
            getScheduledPayments(),
            getPaymentRecords()
          ]);
          setScheduledPayments(payments);
          setPaymentRecords(records);
        } catch (error) {
          console.error('Error fetching card data:', error);
        } finally {
          setLoadingPayments(false);
        }
      };
      fetchCardData();
    } else {
      // Si no hay tarjeta activa, limpiar los datos relacionados
      setScheduledPayments([]);
      setPaymentRecords([]);
      setLoadingPayments(false); // Asegurarse de que el loading se detenga
    }
  }, [activeCard, getPaymentRecords, getScheduledPayments]);


  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const requestsResponse = await getRequests();
        setRequests(requestsResponse);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };

    if (user) {
      const requiredFields = ['municipality', 'gender', 'date_of_birth', 'address', 'phone_number'];
      const isProfileIncomplete = requiredFields.some(field => !user[field]);
      
      if (isProfileIncomplete) {
        navigate('/profile');
        return;
      }
      fetchInitialData();
    }
  }, [user, navigate]);

  const handleCardRequest = async () => {
    setIsRequesting(true);
    const { success, request } = await cardRequest();
    
    if (success && request) {
      setRequests(prev => prev ? [...prev, request] : [request]);
      await refreshCards();
    }
    setIsRequesting(false);
  };

  const handlePayScheduledPayment = (payment: ScheduledPayment) => {
    setSelectedPayment(payment);
    setShowPayDebtDialog(true);
  };

  const handleRequestExtension = (amount: number) => {
    // Lógica para solicitar extensión
  };

  const handlePayDebtSubmit = async (amount: number, reference: string, description: string) => {
    setIsProcessingPayment(true);
    try {
      if (selectedPayment) {
        // Pagar una cuota programada específica
        const result = await payScheduledPayment(selectedPayment.id, {
          amount,
          bank_reference: reference,
          description,
        });

        if (result.success) {
          toast.success({
            title: 'Pago de cuota procesado',
            description: 'Tu pago está en revisión y se reflejará pronto.',
          });
          await refreshCards();
          const payments = await getScheduledPayments();
          setScheduledPayments(payments);
          return { success: true };
        }
        throw new Error(result.message || 'No se pudo procesar el pago de la cuota.');
      } else {
        // Pagar deuda general
        return handlePayDebt(amount, reference, description);
      }
    } catch (error: any) {
      toast.error({
        title: 'Error en el Pago',
        description: error.message || 'Ocurrió un error al procesar el pago.',
      });
      return { success: false };
    } finally {
      setIsProcessingPayment(false);
    }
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

        const updatedTransactions = [newTransaction, ...transactions];
        setTransactions(updatedTransactions);
        await refreshCards();
        
        toast.success({
          title: 'Pago exitoso',
          description: message
        });

        return { success: true, transaction: newTransaction };
      }

      throw new Error(message || 'Error en el servidor');
    } catch (error: any) {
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
      toast.error({
        title: 'Error',
        description: 'Por favor ingresa una descripción del pago'
      });
      return;
    }

    const amount = parseFloat(payConsumptionAmount);
    if (isNaN(amount)) {
      toast.error({
        title: 'Error',
        description: 'Ingrese un monto válido'
      });
      return;
    }

    if (!activeCard || activeCard.status !== 'active') {
      toast.error({
        title: 'Error',
        description: 'No tienes una tarjeta activa para realizar pagos'
      });
      return;
    }

    if (amount > activeCard.balance) {
      toast.error({
        title: 'Error',
        description: 'El monto excede tu saldo disponible'
      });
      return;
    }

    setIsProcessingPayment(true);
    
    try {
      const { success, transaction, updatedCard, message } = await payConsumption(
        amount, 
        payConsumptionDescription
      );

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

        setTransactions([newTransaction, ...transactions]);
        await refreshCards();

        toast.success({
          title: 'Pago exitoso',
          description: message
        });

        setShowPayConsumptionDialog(false);
        setPayConsumptionAmount('');
        setPayConsumptionDescription('');
      } else {
        toast.error({
          title: 'Error',
          description: message || 'No se pudo procesar el pago'
        });
      }
    } catch (error) {
      toast.error({
        title: 'Error',
        description: 'Ocurrió un error al procesar el pago'
      });
      console.error("Payment error:", error);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handlePayDebtDialogChange = (isOpen: boolean) => {
    setShowPayDebtDialog(isOpen);
    if (!isOpen) {
      // Retrasar un poco el reseteo para que el diálogo se cierre con los datos correctos
      // y no se vea un parpadeo en la UI.
      setTimeout(() => {
        setSelectedPayment(null);
      }, 300);
    }
  };

  const renderCardContent = () => {
    if (cardsLoading) {
      return (
        <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
          <Loader2Icon className="h-8 w-8 animate-spin text-blue-500" />
          <p className="text-muted-foreground">Cargando información de la tarjeta...</p>
        </div>
      );
    }

    if (activeCard) {
      const unpaidPayments = scheduledPayments.filter(p => p.status !== 'paid');

      return (
        <>
          <CreditCard 
            cardNumber={activeCard.card_number}
            cardHolder={user?.full_name || ''}
            expiryDate={activeCard.expiry_date}
            balance={activeCard.balance}
            creditLimit={activeCard.credit_limit}
            availableCredit={availableBalance}
            pendingDebt={pendingDebt}
            status={activeCard.status}
          />

          {/* Tasa BCV */}
          {scheduledPayments.length > 0 && scheduledPayments[0].rate && (
            <div className="mt-4 px-2 text-center text-2xl">
              <span className="text-muted-foreground">Tasa BCV actual: </span>
              <span className="font-semibold">{scheduledPayments[0].rate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs/$</span>
            </div>
          )}

          {/* Fechas de Pago */}
          <div className="mt-6 mx-auto flex overflow-x-auto space-x-4 pb-4 px-4 max-h-[80vh] max-w-[1200px]">
            {unpaidPayments.length > 0 ? (
              unpaidPayments.map((payment) => (
                <div key={payment.id} className="bg-white p-4 rounded-lg shadow-lg flex flex-col flex-shrink-0 w-[280px] sm:w-[300px]">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Próximo Pago</span>
                    <span 
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        payment.status === 'late' ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200' : 
                        payment.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200' : 
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200'
                      }`}
                    >
                      {payment.status === 'late' ? 'Atrasado' : payment.status === 'paid' ? 'Pagado' : 'Pendiente'}
                    </span>
                  </div>
                  <div className="mt-1">
                    <p className="text-2xl font-semibold">${Math.abs(payment.remaining_amount).toFixed(2)}</p>
                    {payment.amount_bs && (
                      <p className="text-sm text-muted-foreground">
                        Equivalente a Bs. {Math.abs(payment.amount_bs).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Fecha pago: {new Date(new Date(payment.due_date).getTime() + 12 * 60 * 60 * 1000).toLocaleDateString('es-ES', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric',
                                          })}
                  </p>
                  <div className="mt-auto pt-4">
                    <Button
                      onClick={() => handlePayScheduledPayment(payment)}
                      className="w-full"
                      variant="default"
                      size="sm"
                      disabled={payment.status === 'paid' || activeCard.status !== 'active'}
                    >
                      Pagar
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full text-center text-muted-foreground py-4">No hay pagos programados pendientes.</div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-2 mt-8 px-2">
            <Button 
              onClick={() => setShowExtensionDialog(true)}
              className="flex-1 gap-2"
              variant="outline"
              // disabled={activeCard.status !== 'active'}
              disabled={true}
            >
              <PlusCircleIcon className="h-4 w-4" />
              <span className=" sm:inline">Solicitar Extensión</span>
            </Button>
            <Button 
              onClick={() => setShowPayConsumptionDialog(true)}
              className="flex-1 gap-2 bg-green-600 text-white hover:bg-green-500"
              variant="outline"
              disabled={activeCard.status !== 'active' || availableBalance <= 0}
            >
              <BanknoteIcon className="h-4 w-4" />
              <span className="sm:inline">Pagar Consumo</span>
            </Button>
            <Button 
              onClick={() => setShowPayDebtDialog(true)}
              className="flex-1 gap-2"
              variant="default"
              // disabled={activeCard.status !== 'active' || pendingDebt <= 0}
              disabled={true}
            >
              <BanknoteIcon className="h-4 w-4" />
              <span className="sm:inline">Pagar 30% Inicial</span>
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
                <p className="text-sm">Tu solicitud de tarjeta está siendo procesada</p>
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
              onClick={handleCardRequest}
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
            
            {!cardsLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="mt-2 px-2"
              >
                <Tabs defaultValue="transactions" className="w-full min-h-full overflow-y-auto">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="transactions">Movimientos</TabsTrigger>
                    <TabsTrigger value="payments">Pagos</TabsTrigger>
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
                  <TabsContent value="payments" className="mt-4">
                    {loadingPayments ? (
                      <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
                        <Loader2Icon className="h-8 w-8 animate-spin text-blue-500" />
                        <p className="text-muted-foreground">Cargando historial de pagos...</p>
                      </div>
                    ) : (
                        <PaymentHistory payments={paymentRecords} />
                    )}
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </div>

          {/* Diálogos */}
          <CreditExtensionDialog 
            open={showExtensionDialog} 
            onOpenChange={setShowExtensionDialog}
            creditLimit={activeCard?.credit_limit || 0}
            availableCredit={availableBalance}
            onRequestExtension={handleRequestExtension}
            disabled={!activeCard || activeCard.status !== 'active'}
          />
          
          <PayDebtDialog 
            open={showPayDebtDialog} 
            onOpenChange={handlePayDebtDialogChange}
            pendingDebt={selectedPayment ? Math.abs(selectedPayment.remaining_amount) : pendingDebt}
            rate={selectedPayment?.rate}
            amountBs={selectedPayment?.amount_bs ? Math.abs(selectedPayment.amount_bs) : undefined}
            availableBalance={availableBalance}
            onPayDebt={handlePayDebtSubmit}
            disabled={!activeCard || activeCard.status !== 'active'}
            isSpecificPayment={!!selectedPayment}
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
                {activeCard && parseFloat(payConsumptionAmount) > activeCard.balance && (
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
                  disabled={!payConsumptionAmount || !payConsumptionDescription.trim() || isProcessingPayment ||
                    !activeCard || activeCard.status !== 'active' ||
                    parseFloat(payConsumptionAmount) > (activeCard?.balance || 0)}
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