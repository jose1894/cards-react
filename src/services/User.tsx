// ./services/User.tsx
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { User } from '@/types/User';
import axiosInstance from '@/config/axiosInstance';

export const useUpdateProfile = () => {
  const [user, setUser] = useState<User | null>(null);

  const update = async (userData: User): Promise<boolean> => {
    try {
      const response = await axiosInstance.post('/auth/update-profile', userData,{ headers: {
        'Content-Type': 'multipart/form-data'
      }});

      if (response && response.data && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        setUser(response.data.user);

        toast({
          title: 'Éxito!',
          description: `${response.data.message}, ${response.data.user.full_name}`,
        });

        return true;
      }
    } catch (error) {
      console.error("Error al actualizar el perfil:", error);
      toast({
        title: 'Lo siento!',
        description: `El perfil no pudo ser actualizado`,
      });
    }

    return false;
  };

  return { user, update };
};