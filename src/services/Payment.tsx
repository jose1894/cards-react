import { toast } from '@/hooks/use-toast';
import axios from 'axios';
import axiosInstance from '@/config/axiosInstance';
import { useAuth } from '@/contexts/useAuth';
import { useZone } from '@/contexts';


export const PaymentService = ( ) => {
  const { user } = useAuth();
  const { selectedZone } = useZone();

  const payConsumption = async (amount: number, description: string) => {
    try {
      const payload: Record<string, unknown> = { amount, description, zone_id : selectedZone.id };
      
      const response = await axiosInstance.post('/auth/pay-consumption', payload);

      if (response.data.success) {
        return {
          success: true,
          transaction: response.data.transaction,
          updatedCard: response.data.card,
          message: response.data.message
        };
      }
      throw new Error(response.data.message || 'Error al procesar el pago');
    } catch (error: unknown) {
      let message = 'Error al procesar el pago';
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      return { success: false, message };
    }
  };

  const createPaymentOrder = async (amount: number, reference: string, description: string) => {
    try {
      const response = await axiosInstance.post('/auth/pay-income', {
        amount,
        bank_reference: reference,
        description
      });

      if (response.data.success) {
        return {
          success: true,
          message: response.data.message,
          transaction: response.data.transaction,
          updatedCard: response.data.card
        };
      }
    } catch (error: unknown) {
      let message = 'Error al registrar el pago';
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      return { success: false, message };
    }
  };

  // Exportar el nuevo método
  return { payConsumption, createPaymentOrder };
};