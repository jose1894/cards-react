import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';
import { KeyRoundIcon, Loader2Icon } from 'lucide-react';
import { useAuth } from '@/contexts/useAuth';
import Sidebar from '@/components/Sidebar';
import PageHeader from '@/components/PageHeader';
import { useSidebar } from '@/contexts/SidebarContext';
import ThemeBackground from '@/components/ThemeBackground';
import { useMediaQuery } from '@/hooks/use-media-query';

const ChangePasswordPage = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, changePassword, updateUser } = useAuth(); // Importar updateUser
  const { isSidebarCollapsed, isMobileSidebarOpen, toggleMobileSidebar } = useSidebar();
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (!user) {
    // Esta comprobación es una salvaguarda; la protección de rutas debe manejar esto.
    navigate('/login', { replace: true });
    return null; 
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error({
        title: 'Error',
        description: 'La nueva contraseña y la confirmación no coinciden.',
      });
      return;
    }

    if (newPassword.length < 8) {
      toast.error({
        title: 'Error',
        description: 'La nueva contraseña debe tener al menos 8 caracteres.',
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await changePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      const isSuccessResp = (r: unknown): r is { success: boolean; message?: string } => {
        if (typeof r !== 'object' || r === null) return false;
        const rec = r as Record<string, unknown>;
        return typeof rec['success'] === 'boolean' && rec['success'] === true;
      };

      if (isSuccessResp(response)) {
        const msg = (response as { message?: string }).message;
        toast.success({
          title: 'Contraseña Actualizada',
          description: msg || 'Tu contraseña ha sido actualizada correctamente.',
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        
        // Actualizar el estado del usuario en el contexto para reflejar que el cambio forzado ya no es necesario
        if (user) {
          updateUser({ ...user, force_password_change: false });
        }

        // Redirigir al usuario a su perfil o a la página de inicio
        setTimeout(() => {
          navigate('/profile', { replace: true });
        }, 2000); // Esperar un segundo antes de redirigir
      
      } else {
        // Manejar errores específicos del backend si los hay
        toast.error({
          title: 'Error al cambiar contraseña',
          description: (response && typeof response === 'object' ? (response as Record<string, unknown>)['message'] as string | undefined : undefined) || 'No se pudo actualizar la contraseña. Verifica tu contraseña actual.',
        });
      }
    } catch (error: unknown) {
      let message = 'Ocurrió un error al procesar tu solicitud.';
      if (axios.isAxiosError(error)) {
        console.error('Error al cambiar contraseña (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
        const data = error.response?.data as Record<string, unknown> | undefined;
        message = (data && (data.message as string)) || message;
      } else if (error instanceof Error) {
        console.error('Error al cambiar contraseña:', error.message);
        message = error.message;
      } else {
        console.error('Error al cambiar contraseña:', String(error));
      }
      // Manejar errores de red o del servidor
      toast.error({ title: 'Error Inesperado', description: message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {!isMobile && (
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          isMobile={false} 
        />
      )}
      {isMobile && isMobileSidebarOpen && (
        <>
          <Sidebar 
            isCollapsed={false} 
            isMobile={true} 
            onClose={toggleMobileSidebar} 
          />
          <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden" // md:hidden para que no interfiera en desktop
            onClick={toggleMobileSidebar}
          />
        </>
      )}

      <ThemeBackground className='flex flex-col w-full'>
        <div className="flex flex-col"> {/* flex-1 para que ocupe el espacio disponible */}
          <PageHeader />
          
          <main className='flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex items-center justify-center'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full flex flex-col items-center" // Ajustado max-w para mejor proporción
            >
              <h1 className='text-2xl font-semibold'>Cambiar Contraseña</h1>
              <p className='text-sm text-gray-600'>
                Actualiza tu contraseña de acceso de forma segura.
              </p>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="mt-6 px-2 w-full flex flex-col items-center"
              >
                <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-6">
                  <div>
                    <Label htmlFor="currentPassword">Contraseña Actual</Label>
                    <Input
                      id="currentPassword"
                      name="currentPassword"
                      type="password"
                      placeholder="Ingresa tu contraseña actual"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-1"
                      required
                      autoFocus
                    />
                  </div>
                  <div>
                    <Label htmlFor="newPassword">Nueva Contraseña</Label>
                    <Input
                      id="newPassword"
                      name="newPassword"
                      type="password"
                      placeholder="Mínimo 8 caracteres"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-1"
                      required
                      minLength={8}
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Repite tu nueva contraseña"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-1"
                      required
                      minLength={8}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full gap-2" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2Icon className="h-5 w-5 animate-spin" />
                    ) : (
                      <KeyRoundIcon className="h-5 w-5" />
                    )}
                    Actualizar Contraseña
                  </Button>
                </form>
              </motion.div>
            </motion.div>
          </main>
        </div>
      </ThemeBackground>
    </div>
  );
};

export default ChangePasswordPage;
