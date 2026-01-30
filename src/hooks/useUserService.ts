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

  const uploadDocument = useCallback(
    async (
      userId: number | string,
      docData: FormData
    ): Promise<{ success: boolean; message?: string; errors?: Record<string, string[]> }> => {
      try {
        const response = await axiosInstance.post(`/auth/user/${userId}/documents`, docData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return { success: true, message: response?.data?.message };
      } catch (err: unknown) {
        const maybe = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
        console.error('Error subiendo documento:', maybe);
        return {
          success: false,
          message: maybe?.response?.data?.message || 'Error al subir documento',
          errors: maybe?.response?.data?.errors,
        };
      }
    },
    []
  );

  const getUserDocuments = useCallback(
    async (userId: number | string): Promise<
      Array<{
        id: number;
        name: string;
        uid: boolean | number | string;
        tax_id: boolean | number | string;
        verified?: boolean;
        status?: 'approved' | 'pending' | 'rejected' | string;
      }>
    > => {
      try {
        const response = await axiosInstance.get(`/auth/user/${userId}/documents`);
        const raw = response?.data?.data ?? response?.data ?? [];
        return Array.isArray(raw) ? raw : [];
      } catch (err: unknown) {
        const maybe = err as Record<string, unknown>;
        console.error('Error obteniendo documentos de usuario:', maybe);
        return [];
      }
    },
    []
  );

  const getUserReferences = useCallback(
    async (userId: number | string): Promise<
      Array<{
        id: number | string;
        name: string;
        phone: string;
      }>
    > => {
      try {
        const response = await axiosInstance.get(`/auth/user/${userId}/references`);
        const raw = response?.data?.data ?? response?.data ?? [];
        return Array.isArray(raw) ? raw : [];
      } catch (err: unknown) {
        const maybe = err as Record<string, unknown>;
        console.error('Error obteniendo referencias del usuario:', maybe);
        return [];
      }
    },
    []
  );

  const postUserReferences = useCallback(
    async (
      userId: number | string,
      references: Array<{ name: string; phone: string }>
    ): Promise<{ success: boolean; message?: string; errors?: Record<string, string[]> }> => {
      try {
        // Algunos backends esperan referencias individuales { name, phone } en vez de un array.
        // Intentamos enviar el array; si el backend responde con campos requeridos a nivel raíz,
        // el controlador puede optar por usar el método `postUserReference` por referencia.
        const response = await axiosInstance.post(`/auth/user/${userId}/references`, { references });
        const data = response?.data;
        return { success: Boolean(data?.success ?? true), message: data?.message };
      } catch (err: unknown) {
        const maybe = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
        console.error('Error agregando referencias:', maybe);
        return {
          success: false,
          message: maybe?.response?.data?.message || 'Error al agregar referencias',
          errors: maybe?.response?.data?.errors,
        };
      }
    },
    []
  );

  const postUserReference = useCallback(
    async (
      userId: number | string,
      reference: { name: string; phone: string }
    ): Promise<{ success: boolean; message?: string; errors?: Record<string, string[]> }> => {
      try {
        const response = await axiosInstance.post(`/auth/user/${userId}/references`, reference);
        const data = response?.data;
        return { success: Boolean(data?.success ?? true), message: data?.message };
      } catch (err: unknown) {
        const maybe = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
        console.error('Error agregando referencia:', maybe);
        return {
          success: false,
          message: maybe?.response?.data?.message || 'Error al agregar referencia',
          errors: maybe?.response?.data?.errors,
        };
      }
    },
    []
  );

  return { update, getCards, uploadDocument, getUserDocuments, getUserReferences, postUserReferences, postUserReference };
};

export default useUserService;
