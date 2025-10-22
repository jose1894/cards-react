import axiosInstance from '@/config/axiosInstance';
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
      const maybe = error as Record<string, unknown>;
      const response = maybe['response'] as Record<string, unknown> | undefined;
      const data = response?.['data'] as Record<string, unknown> | undefined;
      const message = data?.['message'] as string | undefined || 'No se pudo cargar el historial de pagos.';
      toast.error({ title: 'Error al obtener historial de pagos', description: message });
      return [];
    }
  }, [endpoint, toast]);

  return { getPaymentRecords };
};
