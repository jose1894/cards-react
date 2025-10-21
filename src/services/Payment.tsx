import { toast } from '@/hooks/use-toast';
import axiosInstance from '@/config/axiosInstance';
import { useAuth } from '@/contexts/AuthContext';


export const PaymentService = ( ) => {
  const { user } = useAuth();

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
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al procesar el pago'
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
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al registrar el pago';
      return {
        success: false, 
        message: errorMessage
      };
    }
  };

  // Exportar el nuevo método
  return { payConsumption, createPaymentOrder };
};