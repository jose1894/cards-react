import axiosInstance from '@/config/axiosInstance';
import axios from 'axios';
import { toast } from '@/hooks/use-toast';
import { CardRequest } from '@/types/CardRequest';

export const RequestCard = () => {
  const cardRequest = async (): Promise<{success: boolean, request?: CardRequest}> => {
    try {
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
        const raw = (data.request || data.data) as Record<string, unknown> | undefined;
        const normalizeStatus = (s: unknown): CardRequest['status'] => {
          const str = String(s ?? '').toLowerCase();
          if (str.includes('pending')) return 'pending';
          if (str.includes('rejected')) return 'rejected';
          if (str.includes('approved')) return 'approved';
          return 'pending';
        };

        const mapped: CardRequest | undefined = raw ? {
          id: String(raw['id'] ?? ''),
          status: normalizeStatus(raw['status']),
          rejectionReason: (raw['rejectionReason'] as string) || (raw['rejection_reason'] as string) || undefined,
          created_at: String(raw['created_at'] ?? raw['createdAt'] ?? new Date().toISOString()),
        } : undefined;

        return {
          success: true,
          request: mapped,
        };
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error al solicitar tarjeta (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error al solicitar tarjeta:', error.message);
      } else {
        console.error('Error al solicitar tarjeta:', String(error));
      }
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

  return { cardRequest, getRequests };
};