import axiosInstance from '@/config/axiosInstance';
import { useAuth } from '@/contexts/useAuth';
import { useCallback } from 'react';

export const useUserService = () => {
  const { updateUser } = useAuth();

  const update = useCallback(async (userData: FormData): Promise<{
    success: boolean;
    errors?: Record<string, string[]>;
    message?: string;
  }> => {
    try {
      const response = await axiosInstance.post('/auth/update-profile', userData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response?.data?.user) {
        updateUser(response.data.user);
        return {
          success: true,
          message: response.data.message
        };
      }
    } catch (err: unknown) {
      type ErrorResponse = { response?: { data?: { errors?: Record<string, string[]>; message?: string } } };
      const maybe = err as ErrorResponse;
      console.error('Error al actualizar el perfil:', maybe);

      if (maybe?.response?.data?.errors) {
        return {
          success: false,
          errors: maybe.response.data.errors
        };
      }

      return {
        success: false,
        message: maybe?.response?.data?.message || 'Error al actualizar el perfil'
      };
    }

    return { success: false, message: 'Error desconocido' };
  }, [updateUser]);

  const getCards = useCallback(async (): Promise<Record<string, unknown>[]> => {
    try {
      const response = await axiosInstance.get('/auth/user-cards');
      return (response?.data?.cards as Record<string, unknown>[]) || [];
    } catch (err: unknown) {
      const maybe = err as Record<string, unknown>;
      console.error('Error al recuperar las tarjetas:', maybe);
      throw maybe;
    }
  }, []);

  return { update, getCards };
};

export default useUserService;
