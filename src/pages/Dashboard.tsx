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
import BusinessCard from '@/components/BusinessCard';

const Dashboard = () => {
  const [creditCards, setCreditCards] = useState<any[] | null>(null);
  const [requests, setRequests] = useState<any[] | null>(null);
  const [creditCardData, setCreditCardData] = useState(cardData);
  const [transactions, setTransactions] = useState(transactionData);
  const [showExtensionDialog, setShowExtensionDialog] = useState(false);
  const [showPayDebtDialog, setShowPayDebtDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Nuevo estado para carga
  const { user, logout } = useAuth();
  const { getCards } = UserService();
  const { getRequests, cardRequest } = RequestCard();
  const { isSidebarCollapsed, toggleSidebar } = useSidebar();
  const [isRequesting, setIsRequesting] = useState(false);
  const navigate = useNavigate(); 

  useEffect(() => {
    const fetchData = async () => {
      // Verificación de perfil primero
      console.log('Dashboard cargo');
      if (user) {
        const requiredFields = ['municipality', 'gender', 'date_of_birth', 'address', 'phone_number',];
        const isProfileIncomplete = requiredFields.some(field => !user[field]);
        
        if (isProfileIncomplete) {
          navigate('/profile');
          return; // Importante: Detener la ejecución aquí
        }
      }
  
      // Si el perfil está completo, continuar con la carga de datos
      setIsLoading(true);
      
      try {
        const [cardsResponse, requestsResponse] = await Promise.all([
          getCards(),
          getRequests()
        ]);
        
        setCreditCards(cardsResponse);
        setRequests(requestsResponse);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchData();
  }, [user, navigate]); // Asegurar que user esté en las dependencias

  const handleCardRequest = async () => {
    setIsRequesting(true);
    const { success, request } = await cardRequest();
    
    if (success && request) {
      // Actualizar el estado local inmediatamente
      setRequests(prev => prev ? [...prev, request] : [request]);
    }
    setIsRequesting(false);
  };

  const handleRequestExtension = (amount: number) => {
    // Lógica existente...
  };

  const handlePayDebt = (amount: number) => {
    // Lógica existente...
  };

  const renderCardContent = () => {
    // Mostrar spinner mientras carga
    if (isLoading) {
      return (
        <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
          <Loader2Icon className="h-8 w-8 animate-spin text-blue-500" />
          <p className="text-muted-foreground">Cargando información...</p>
        </div>
      );
    }

    // 1. Si tiene tarjetas aprobadas
    if (creditCards && creditCards.length > 0) {
      return (
        <>
          <CreditCard 
            cardNumber={creditCards[0].card_number}
            cardHolder={user.full_name}
            expiryDate={creditCards[0].expiry_date}
            balance={creditCards[0]?.balance || creditCards[0].credit_limit}
            creditLimit={creditCards[0].credit_limit}
            availableCredit={creditCards[0].credit_limit}
          />
          {/* <BusinessCard /> */}

          <div className="flex justify-between gap-2 mt-6">
            <Button 
              onClick={() => setShowExtensionDialog(true)}
              className="flex-1 gap-2"
              variant="outline"
            >
              <PlusCircleIcon className="h-4 w-4" />
              Solicitar Extensión
            </Button>
            <Button 
              onClick={() => setShowPayDebtDialog(true)}
              className="flex-1 gap-2"
              variant="default"
              disabled={creditCardData.pendingDebt <= 0}
            >
              <BanknoteIcon className="h-4 w-4" />
              Pagar Deuda
            </Button>
          </div>
        </>
      );
    }

    // 2. Si no tiene tarjetas pero tiene solicitudes pendientes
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

    // 3. No tiene tarjetas ni solicitudes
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
      <Sidebar isCollapsed={isSidebarCollapsed} />

      <ThemeBackground className="flex-1 shadow-lg">
        <div className="flex-1 px-6 pb-20">
          <PageHeader />

          <div className="w-full mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-between mt-6">
                <h1 className="text-2xl text-white font-semibold">Mi Tarjeta de Consumo</h1>
                  {user && (
                  <p className="text-sm text-muted-foreground">Hola, {user.full_name}</p>
                )}
                <p className="text-sm text-muted-foreground">Gestiona tu tarjeta de consumo y movimientos</p>
            </motion.div>
            {renderCardContent()}
            
            {/* Solo mostrar tabs cuando ya cargó la información */}
            {!isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="mt-8"
              >
                <Tabs defaultValue="transactions" className="w-full">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="transactions">Movimientos</TabsTrigger>
                    <TabsTrigger value="statistics">Estadísticas</TabsTrigger>
                    <TabsTrigger value="calendar">Calendario</TabsTrigger>
                  </TabsList>
                  <TabsContent value="transactions" className="mt-4">
                    <div className="flex justify-between items-center mb-6">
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
                    <TransactionHistory transactions={transactions} />
                  </TabsContent>
                  <TabsContent value="statistics" className="flex items-center justify-center h-64 text-muted-foreground">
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
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </div>

          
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
            pendingDebt={creditCardData.pendingDebt}
            onPayDebt={handlePayDebt}
          />
        </div>
      </ThemeBackground>
    </div>
  );
};

export default Dashboard;