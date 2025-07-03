import axiosInstance from '@/config/axiosInstance';
import { useToast } from '@/hooks/use-toast';

export interface ScheduledPayment {
  id: number;
  card_id: number;
  transaction_id: string;
  amount: number;
  remaining_amount: number;
  paid_amount: number;
  amount_bs?: number;
  rate?: number;
  due_date: string;
  paid_date: string | null;
  status: 'late' | 'paid' | 'pending';
  installment: string;
  payment_method: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateScheduledPaymentData {
  card_id: number;
  transaction_id: string;
  amount: number;
  due_date: string;
  installment: string;
  notes?: string;
}

export interface UpdateScheduledPaymentData {
  status?: 'late' | 'paid' | 'pending';
  paid_date?: string | null;
  payment_method?: string;
  notes?: string;
}

export const ScheduledPaymentsService = () => {
  const { toast } = useToast();
  const endpoint = '/auth/scheduled-payments';

  const getScheduledPayments = async (): Promise<ScheduledPayment[]> => {
    try {
      const response = await axiosInstance.get(endpoint);
      return response.data.data || [];
    } catch (error: any) {
      toast.error({
        title: 'Error al obtener pagos programados',
        description: error.response?.data?.message || 'No se pudieron cargar los pagos programados.',
      });
      return [];
    }
  };

  const createScheduledPayment = async (data: CreateScheduledPaymentData) => {
    try {
      const response = await axiosInstance.post(endpoint, data);
      toast.success({
        title: 'Pago programado creado',
        description: 'El nuevo pago programado se ha creado correctamente.',
      });
      return { success: true, payment: response.data.data };
    } catch (error: any) {
      const message = error.response?.data?.message || 'No se pudo crear el pago programado.';
      toast.error({
        title: 'Error al crear pago programado',
        description: message,
      });
      return { success: false, message, errors: error.response?.data?.errors };
    }
  };

  const updateScheduledPayment = async (id: number, data: UpdateScheduledPaymentData) => {
    try {
      const response = await axiosInstance.put(`${endpoint}/${id}`, data);
      toast.success({
        title: 'Pago programado actualizado',
        description: 'El pago programado se ha actualizado correctamente.',
      });
      return { success: true, payment: response.data.data };
    } catch (error: any) {
      const message = error.response?.data?.message || 'No se pudo actualizar el pago programado.';
      toast.error({
        title: 'Error al actualizar pago programado',
        description: message,
      });
      return { success: false, message, errors: error.response?.data?.errors };
    }
  };

  const deleteScheduledPayment = async (id: number) => {
    try {
      await axiosInstance.delete(`${endpoint}/${id}`);
      toast.success({
        title: 'Pago programado eliminado',
        description: 'El pago programado se ha eliminado correctamente.',
      });
      return { success: true };
    } catch (error: any) {
      const message = error.response?.data?.message || 'No se pudo eliminar el pago programado.';
      toast.error({
        title: 'Error al eliminar pago programado',
        description: message,
      });
      return { success: false, message };
    }
  };

  return {
    getScheduledPayments,
    createScheduledPayment,
    updateScheduledPayment,
    deleteScheduledPayment,
  };
};