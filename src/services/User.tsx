import { toast } from '@/hooks/use-toast';
import axiosInstance from '@/config/axiosInstance';
import { useAuth } from '@/contexts/AuthContext';

export const UserService = () => {
  const { user, updateUser } = useAuth();

  const update = async (userData: FormData): Promise<{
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
    } catch (error: any) {
      console.error("Error al actualizar el perfil:", error);
      
      if (error.response?.data?.errors) {
        // Retornamos los errores de validación para manejarlos en el componente
        return {
          success: false,
          errors: error.response.data.errors
        };
      }

      // Error genérico
      return {
        success: false,
        message: error.response?.data?.message || 'Error al actualizar el perfil'
      };
    }

    return { success: false, message: 'Error desconocido' };
  };

  const getCards = async (): Promise<any[]> => {
    try {
      const response = await axiosInstance.get('/auth/user-cards');
      return response?.data?.cards || [];
    } catch (error) {
      console.error("Error al recuperar las tarjetas:", error);
      throw error; // Dejamos que el componente maneje este error
    }
  };


  return { update, getCards };
};