import { toast } from '@/hooks/use-toast';
import axiosInstance from '@/config/axiosInstance';
import { useAuth } from '@/contexts/useAuth';

export const usePaymentService = () => {
  const { user } = useAuth();

  const extractAxiosMessage = (err: unknown) => {
    try {
      const maybe = err as Record<string, unknown>;
      const response = maybe['response'] as Record<string, unknown> | undefined;
      const data = response?.['data'] as Record<string, unknown> | undefined;
      const message = data?.['message'] as string | undefined;
      return message || undefined;
    } catch {
      return undefined;
    }
  };

  const payConsumption = async (amount: number, description: string) => {
    try {
      const response = await axiosInstance.post('/auth/pay-consumption', {
        amount,
        description
      });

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
      const message = extractAxiosMessage(error) || 'Error al procesar el pago';
      return {
        success: false,
        message
      };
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
      const errorMessage = extractAxiosMessage(error) || 'Error al registrar el pago';
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  return { payConsumption, createPaymentOrder };
};
