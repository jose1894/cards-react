import axiosInstance from '@/config/axiosInstance';
import axios from 'axios';
import { useToast } from '@/hooks/use-toast';
import { useCallback } from 'react';
import { useZone } from '@/contexts/useZone';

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

export const useScheduledPaymentsService = () => {
  const { toast } = useToast();
  const { selectedZone } = useZone();
  const zoneId = selectedZone ? String(selectedZone.id) : null;
  const endpoint = '/auth/scheduled-payments';

  const getScheduledPayments = useCallback(async (): Promise<ScheduledPayment[]> => {
    try {
      const response = await axiosInstance.get(endpoint, { params: { all: true } });
      return response.data || [];
    } catch (error: unknown) {
      let message = 'No se pudieron cargar los pagos programados.';
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
      }
      toast.error({
        title: 'Error al obtener pagos programados',
        description: message,
      });
      return [];
    }
  }, [endpoint, toast]);

  const createScheduledPayment = useCallback(async (data: Record<string, unknown>) => {
    try {
      const response = await axiosInstance.post(endpoint, data);
      toast.success({ title: 'Pago programado creado', description: 'El nuevo pago programado se ha creado correctamente.' });
      return { success: true, payment: response.data.data };
    } catch (error: unknown) {
      let message = 'No se pudo crear el pago programado.';
      let errors: unknown = undefined;
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
        errors = data?.errors;
      }
      toast.error({ title: 'Error al crear pago programado', description: message });
      return { success: false, message, errors };
    }
  }, [endpoint, toast]);

  const updateScheduledPayment = useCallback(async (id: number, data: Record<string, unknown>) => {
    try {
      const response = await axiosInstance.put(`${endpoint}/${id}`, data);
      toast.success({ title: 'Pago programado actualizado', description: 'El pago programado se ha actualizado correctamente.' });
      return { success: true, payment: response.data.data };
    } catch (error: unknown) {
      let message = 'No se pudo actualizar el pago programado.';
      let errors: unknown = undefined;
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
        errors = data?.errors;
      }
      toast.error({ title: 'Error al actualizar pago programado', description: message });
      return { success: false, message, errors };
    }
  }, [endpoint, toast]);

  const deleteScheduledPayment = useCallback(async (id: number) => {
    try {
      await axiosInstance.delete(`${endpoint}/${id}`);
      toast.success({ title: 'Pago programado eliminado', description: 'El pago programado se ha eliminado correctamente.' });
      return { success: true };
    } catch (error: unknown) {
      let message = 'No se pudo eliminar el pago programado.';
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
      }
      toast.error({ title: 'Error al eliminar pago programado', description: message });
      return { success: false, message };
    }
  }, [endpoint, toast]);

  const payScheduledPayment = useCallback(async (
    id: number,
    data: Record<string, unknown>,
    paymentSelection?: { bankId?: number | string; accountId?: number | string; paymentMethodId?: number }
  ) => {
    try {
      // Añadir zona seleccionada al payload si está disponible
      const payload: Record<string, unknown> = { ...data, zone_id: zoneId };
      // si se pasó paymentSelection, mapear a los campos que espera el backend
      if (paymentSelection) {
        if (paymentSelection.bankId !== undefined) payload.bank_id = paymentSelection.bankId;
        if (paymentSelection.accountId !== undefined) payload.account_id = paymentSelection.accountId;
        if (paymentSelection.paymentMethodId !== undefined) payload.payment_method_id = paymentSelection.paymentMethodId;
      }
      const response = await axiosInstance.post(`${endpoint}/${id}/pay`, payload);
      toast.success({ title: 'Pago de cuota procesado', description: 'El pago de la cuota se ha registrado y está en revisión.' });
      return { success: true, data: response.data.data };
    } catch (error: unknown) {
      let message = 'No se pudo procesar el pago de la cuota.';
      let errors: unknown = undefined;
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
        errors = data?.errors;
      }
      toast.error({ title: 'Error al pagar cuota', description: message });
      return { success: false, message, errors };
    }
  }, [endpoint, toast, zoneId]);

  return {
    getScheduledPayments,
    createScheduledPayment,
    updateScheduledPayment,
    deleteScheduledPayment,
    payScheduledPayment,
  };
};
