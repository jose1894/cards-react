import axiosInstance from '@/config/axiosInstance';
import { toast } from '@/hooks/use-toast';

export const RequestCard = () => {
  const cardRequest = async (): Promise<{success: boolean, request?: any}> => {
    try {
      const response = await axiosInstance.post('auth/request-card');
      
      interface ReqResp {
        success?: boolean;
        request?: Record<string, unknown>;
        data?: Record<string, unknown>;
        message?: string;
      }

      const response = await axiosInstance.post<ReqResp>('auth/request-card');
      const data = response.data;
      if (data?.success) {
        toast.success({
          title: 'Solicitud enviada',
          description: 'Tu solicitud de tarjeta está en revisión',
        });
        return {
          success: true,
          request: data.request || data.data || undefined
        };
      }
    } catch (error: unknown) {
      console.error('Error al solicitar tarjeta:', error);
      toast.error({
        title: 'Error',
        description: 'No se pudo enviar la solicitud de tarjeta',
      });
    }
    return { success: false };
  };

  const getRequests = async () => {
    try {
      console.log('Obteniendo solicitudes')
      const response = await axiosInstance.get('auth/requests');
      return response.data.requests || [];
    } catch (error: unknown) {
      console.error('Error al obtener solicitudes:', error);
      return [];
    }
  };

  return { cardRequest, getRequests };
};