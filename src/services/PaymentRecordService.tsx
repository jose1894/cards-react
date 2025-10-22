import axios from 'axios';
import axiosInstance from '@/config/axiosInstance';
import { useToast } from '@/hooks/use-toast';
import { useCallback } from 'react';
import type { PaymentRecord } from '@/types/PaymentRecord';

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
      return data as PaymentRecord[];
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