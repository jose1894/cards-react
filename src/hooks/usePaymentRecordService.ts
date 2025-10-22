import axiosInstance from '@/config/axiosInstance';
import axios from 'axios';
import { useToast } from '@/hooks/use-toast';
import { useCallback } from 'react';

export const usePaymentRecordService = () => {
  const { toast } = useToast();
  const endpoint = '/auth/payment-records';

  const getPaymentRecords = useCallback(async () => {
    try {
      const response = await axiosInstance.get(endpoint);
      const data = response.data.data || response.data || [];
      if (!Array.isArray(data)) return [];
      return data;
    } catch (error: unknown) {
      let message = 'No se pudo cargar el historial de pagos.';
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data?.message as string) || message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      toast.error({ title: 'Error al obtener historial de pagos', description: message });
      return [];
    }
  }, [endpoint, toast]);

  return { getPaymentRecords };
};
