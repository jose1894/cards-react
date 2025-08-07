
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCard } from '@/contexts/CardContext';
import { useSidebar } from '@/contexts/SidebarContext';
import { RequestCard } from '@/services/RequestCard';
import { PaymentService } from '@/services/Payment';
import { ScheduledPaymentsService, type ScheduledPayment } from '@/services/ScheduledPaymentsService.tsx';
import { PaymentRecordService, type PaymentRecord } from '@/services/PaymentRecordService.tsx';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/types/Card';
import { User } from '@/types/User';
import { CardRequest } from '@/types/CardRequest';

interface Transaction {
  id: string;
  transaction_date: string;
  description: string;
  amount: number;
  type: string;
  category: string;
  balanceAfter: number;
  status: string;
}

export const useDashboard = () => {
  const { activeCard, cards, loading: cardsLoading, refreshCards } = useCard();
  const [showExtensionDialog, setShowExtensionDialog] = useState(false);
  const [showPayDebtDialog, setShowPayDebtDialog] = useState(false);
  const [showPayConsumptionDialog, setShowPayConsumptionDialog] = useState(false);
  const [payConsumptionAmount, setPayConsumptionAmount] = useState('');
  const [payConsumptionDescription, setPayConsumptionDescription] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [pendingDebt, setPendingDebt] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [requests, setRequests] = useState<CardRequest[] | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const [scheduledPayments, setScheduledPayments] = useState<ScheduledPayment[]>([]);
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<ScheduledPayment | null>(null);
  const { user } = useAuth();
  const { getRequests, cardRequest } = RequestCard();
  const { payConsumption, createPaymentOrder } = PaymentService();
  const { getScheduledPayments, payScheduledPayment } = ScheduledPaymentsService();
  const { getPaymentRecords } = PaymentRecordService();
  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, toggleMobileSidebar } = useSidebar();
  const navigate = useNavigate();
  const { toast } = useToast();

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
      setScheduledPayments([]);
      setPaymentRecords([]);
      setLoadingPayments(false);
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
    // Logic for requesting extension
  };

  const handlePayDebtSubmit = async (amount: number, reference: string, description: string) => {
    setIsProcessingPayment(true);
    try {
      if (selectedPayment) {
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
      setTimeout(() => {
        setSelectedPayment(null);
      }, 300);
    }
  };

  return {
    activeCard,
    cards,
    cardsLoading,
    showExtensionDialog,
    setShowExtensionDialog,
    showPayDebtDialog,
    setShowPayDebtDialog,
    showPayConsumptionDialog,
    setShowPayConsumptionDialog,
    payConsumptionAmount,
    setPayConsumptionAmount,
    payConsumptionDescription,
    setPayConsumptionDescription,
    isProcessingPayment,
    availableBalance,
    pendingDebt,
    transactions,
    requests,
    isRequesting,
    scheduledPayments,
    paymentRecords,
    loadingPayments,
    selectedPayment,
    user,
    isSidebarCollapsed,
    toggleSidebar,
    isMobileSidebarOpen,
    toggleMobileSidebar,
    handleCardRequest,
    handlePayScheduledPayment,
    handleRequestExtension,
    handlePayDebtSubmit,
    handlePayConsumption,
    handlePayDebtDialogChange,
  };
};
