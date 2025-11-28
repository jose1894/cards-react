
import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { useCard } from '@/contexts/useCard';
import { useSidebar } from '@/contexts';
import { useRequestCard } from '@/hooks/useRequestCard';
import { usePaymentService } from '@/hooks/usePaymentService';
import { useScheduledPaymentsService, type ScheduledPayment } from '@/hooks/useScheduledPaymentsService';
import { usePaymentRecordService } from '@/hooks/usePaymentRecordService';
import type { PaymentRecord } from '@/types/PaymentRecord';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/types/Card';
import { User } from '@/types/User';
import { Transaction as Tx } from '@/types/Transaction';
import { CardRequest } from '@/types/CardRequest';

export type Transaction = Tx;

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
  // Use hooks wrappers for services so hooks are called at top-level
  const { getRequests, cardRequest } = useRequestCard();
  const { payConsumption, createPaymentOrder } = usePaymentService();
  const { getScheduledPayments, payScheduledPayment } = useScheduledPaymentsService();
  const { getPaymentRecords } = usePaymentRecordService();
  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, toggleMobileSidebar } = useSidebar();
  const navigate = useNavigate();
  const { toast } = useToast();

  const extractMessage = (err: unknown) => {
    if (!err) return 'Error desconocido';
    if (typeof err === 'string') return err;
    if (err instanceof Error) return err.message;
    // last resort
    try { return JSON.stringify(err); } catch { return 'Error desconocido'; }
  };

  useEffect(() => {
    // Only trigger when the selected card id changes. Using the whole `activeCard`
    // object in deps caused repeated runs because its reference changes even when
    // underlying id stays the same (CardProvider may recreate the object).
    if (activeCard && activeCard.id) {
      setAvailableBalance(activeCard.balance);
      setPendingDebt(activeCard.debt);
      setTransactions(activeCard.transactions.map((t: Transaction) => ({
        id: t.id,
        transaction_date: t.transaction_date,
        description: t.description,
        amount: Number(t.amount),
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
          } catch (error: unknown) {
          if (axios.isAxiosError && axios.isAxiosError(error)) {
            console.error('Error fetching card data (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
          } else if (error instanceof Error) {
            console.error('Error fetching card data:', error.message);
          } else {
            console.error('Error fetching card data:', String(error));
          }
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
  // getPaymentRecords and getScheduledPayments are service functions recreated
  // on every render by their factories; including them in deps caused this
  // effect to re-run continuously. We intentionally depend only on
  // `activeCard?.id` here so transient object identity changes don't re-trigger
  // network calls.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCard?.id]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const requestsResponse = await getRequests();
        setRequests(requestsResponse);
      } catch (error: unknown) {
        if (axios.isAxiosError && axios.isAxiosError(error)) {
          console.error('Error fetching initial data (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
        } else if (error instanceof Error) {
          console.error('Error fetching initial data:', error.message);
        } else {
          console.error('Error fetching initial data:', String(error));
        }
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
  // getRequests is a service function created per-render; avoid including
  // it in deps to prevent repeated fetches. Depend on user/navigate only.
  // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handlePayDebtSubmit = async (
    amount: number,
    reference: string,
    description: string,
    paymentSelection?: { bankId?: number | string; accountId?: number | string; paymentMethodId?: number }
  ) => {
    setIsProcessingPayment(true);
    try {
      if (selectedPayment) {
        const result = await payScheduledPayment(selectedPayment.id, {
          amount,
          bank_reference: reference,
          description,
          // incluir selección si viene
          bank_id: paymentSelection?.bankId,
          account_id: paymentSelection?.accountId,
          payment_method_id: paymentSelection?.paymentMethodId,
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
        return handlePayDebt(amount, reference, description, paymentSelection);
      }
    } catch (error: unknown) {
      const message = extractMessage(error);
      toast.error({
        title: 'Error en el Pago',
        description: message,
      });
      return { success: false };
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handlePayScheduledGroup = async (
    payments: ScheduledPayment[],
    amount: number,
    reference: string,
    description: string,
    paymentSelection?: { bankId?: number | string; accountId?: number | string; paymentMethodId?: number }
  ) => {
    setIsProcessingPayment(true);
    try {
      // Distribuir el `amount` entre las cuotas en orden (más antiguo → más reciente).
      let remainingToAllocate = Math.round((Number(amount) || 0) * 100) / 100;

      // Clonar y ordenar por due_date asc
      const paymentsOrdered = [...payments].sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

      for (const p of paymentsOrdered) {
        if (remainingToAllocate <= 0) break;

        const due = Math.round((Number(p.remaining_amount || 0)) * 100) / 100;
        if (due <= 0) continue;

        const payAmount = Math.round(Math.min(remainingToAllocate, due) * 100) / 100;

        const result = await payScheduledPayment(p.id, {
          amount: payAmount,
          bank_reference: reference,
          description,
          bank_id: paymentSelection?.bankId,
          account_id: paymentSelection?.accountId,
          payment_method_id: paymentSelection?.paymentMethodId,
        });

        if (!result || !result.success) {
          throw new Error(result?.message || `Error procesando pago de cuota ${p.id}`);
        }

        remainingToAllocate = Math.round((remainingToAllocate - payAmount) * 100) / 100;
      }

      toast.success({ title: 'Pagos procesados', description: 'Los pagos programados fueron procesados correctamente.' });
      await refreshCards();
      const paymentsList = await getScheduledPayments();
      setScheduledPayments(paymentsList);
      return { success: true };
    } catch (error: unknown) {
      const message = extractMessage(error);
      toast.error({ title: 'Error en pagos', description: message });
      return { success: false };
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handlePayDebt = async (
    amount: number,
    reference: string,
    description: string,
    paymentSelection?: { bankId?: number | string; accountId?: number | string; paymentMethodId?: number }
  ) => {
    try {
      setIsProcessingPayment(true);
      
      const { success, transaction, updatedCard, message } = await createPaymentOrder(
        amount,
        reference,
        description,
        paymentSelection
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
    } catch (error: unknown) {
      const message = extractMessage(error);
      toast.error({
        title: 'Error',
        description: message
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
      } catch (error: unknown) {
      toast.error({
        title: 'Error',
        description: 'Ocurrió un error al procesar el pago'
      });
      if (axios.isAxiosError && axios.isAxiosError(error)) {
        console.error('Payment error (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Payment error:', error.message);
      } else {
        console.error('Payment error:', String(error));
      }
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
    handlePayScheduledGroup,
    handlePayDebtSubmit,
    handlePayConsumption,
    handlePayDebtDialogChange,
  };
};
