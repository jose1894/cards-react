import axiosInstance from '@/config/axiosInstance';
import axios from 'axios';
import { toast } from '@/hooks/use-toast';
import { CardRequest } from '@/types/CardRequest';

export const useRequestCard = () => {
  const cardRequest = async (): Promise<{success: boolean, request?: CardRequest}> => {
    try {
      const response = await axiosInstance.post('auth/request-card');
      const data = response?.data;
      if (data && data.success) {
        const rawRequest = data.request || data.data || data;
        const mapped: CardRequest = {
          id: String((rawRequest && rawRequest.id) || ''),
          status: (rawRequest && (rawRequest.status || rawRequest.state)) || 'pending',
          rejectionReason: (rawRequest && (rawRequest.rejectionReason || rawRequest.rejection_reason)) || undefined,
          created_at: (rawRequest && (rawRequest.created_at || rawRequest.createdAt || new Date().toISOString())) as string,
        };
        toast.success({
          title: 'Solicitud enviada',
          description: 'Tu solicitud de tarjeta está en revisión',
        });
        return { success: true, request: mapped };
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error al solicitar tarjeta (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error al solicitar tarjeta:', error.message);
      } else {
        console.error('Error al solicitar tarjeta:', String(error));
      }
      toast.error({ title: 'Error', description: 'No se pudo enviar la solicitud de tarjeta' });
    }
    return { success: false };
  };

  const getRequests = async (): Promise<CardRequest[]> => {
    try {
      const response = await axiosInstance.get('auth/requests');
      const data = response?.data?.requests as CardRequest[] | undefined;
      return data || [];
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error al obtener solicitudes (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error al obtener solicitudes:', error.message);
      } else {
        console.error('Error al obtener solicitudes:', String(error));
      }
      return [];
    }
  };

  const resubmitRequest = async (id: string | number): Promise<{ success: boolean; request?: CardRequest }> => {
    try {
      const response = await axiosInstance.post(`auth/requests/${id}/resubmit`, {});
      const data = response?.data;
      if (data) {
        const rawRequest = data.request || data.data || data;
        const mapped: CardRequest = {
          id: String((rawRequest && rawRequest.id) || id),
          status: (rawRequest && (rawRequest.status || rawRequest.state)) || 'pending',
          rejectionReason: (rawRequest && (rawRequest.rejectionReason || rawRequest.rejection_reason)) || undefined,
          created_at: (rawRequest && (rawRequest.created_at || rawRequest.createdAt || new Date().toISOString())) as string,
        };
        return { success: true, request: mapped };
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error al reenviar solicitud (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error al reenviar solicitud:', error.message);
      } else {
        console.error('Error al reenviar solicitud:', String(error));
      }
    }
    return { success: false };
  };

  return { cardRequest, getRequests, resubmitRequest };
};
