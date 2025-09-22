import axiosInstance from '@/config/axiosInstance';
import { toast } from '@/hooks/use-toast';

export const RequestCard = () => {
  const cardRequest = async (): Promise<{success: boolean, request?: any}> => {
    try {
      const response = await axiosInstance.post('auth/request-card');
      
      if (response.success) {
        toast.success({
          title: 'Solicitud enviada',
          description: 'Tu solicitud de tarjeta está en revisión',
        });
        return {
          success: true,
          request: response.data // Asume que el backend devuelve la solicitud creada
        };
      }
    } catch (error) {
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
    } catch (error) {
      console.error('Error al obtener solicitudes:', error);
      return [];
    }
  };

  return { cardRequest, getRequests };
};