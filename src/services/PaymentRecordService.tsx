import axios from 'axios';
import axiosInstance from '@/config/axiosInstance';
import { useToast } from '@/hooks/use-toast';
import { useCallback } from 'react';

export interface PaymentRecord {
  id: number;
  user_id: number;
  card_id: number;
  amount: number;
  amount_bs: number;
  rate: number;
  payment_date: string;
  status: 'pending' | 'approved' | 'rejected';
  payment_method: string;
  bank_reference: string;
  description: string | null;
  rejection_reason?: string | null;
  created_at: string;
  updated_at: string;
  // Some backends may return a scheduled payment id in different keys
  scheduled_payment_id?: number | string;
  scheduledPaymentId?: number | string;
}

export const PaymentRecordService = () => {
  const { toast } = useToast();
  const endpoint = '/auth/payment-records';

  const getPaymentRecords = useCallback(async (): Promise<PaymentRecord[]> => {
    try {
      const response = await axiosInstance.get(endpoint);
      // Verifica diferentes formatos de respuesta
      const data = response.data.data || response.data || [];
      if (!Array.isArray(data)) {
        console.warn('Expected array but got:', data);
        return [];
      }
      return data;
    } catch (err: unknown) {
      let message = 'No se pudo cargar el historial de pagos.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
      }
      toast.error({ title: 'Error al obtener historial de pagos', description: message });
      return [];
    }
  }, [endpoint, toast]);

  return {
    getPaymentRecords,
  };
};