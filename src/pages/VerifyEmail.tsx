// components/VerifyEmail.tsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { MailCheckIcon, MailWarningIcon, RefreshCwIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/useAuth';
import ThemeBackground from '@/components/ThemeBackground';

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, resendVerificationEmail, logout } = useAuth();
  const [isResending, setIsResending] = useState(false);
  
  // Obtener el email del estado de la navegación o del usuario autenticado
  const email = location.state?.email || user?.email;

  const handleResendEmail = async () => {
    setIsResending(true);
    try {
      await resendVerificationEmail();
      toast.success({
        title: 'Email reenviado',
        description: 'Hemos enviado un nuevo enlace de verificación a tu correo.',
      });
    } catch (error: unknown) {
      toast.error({
        title: 'Error',
        description: 'No pudimos reenviar el email de verificación.',
      });
    } finally {
      setIsResending(false);
    }
  };


  const loginRedirect = () => {
    logout()
    navigate('/login');
  };


  return (
    <ThemeBackground className="flex flex-col justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full mx-auto px-4 pt-16 min-h-screen"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Verifica tu email</h1>
          <p className="text-gray-600 mt-2">Para acceder al dashboard, verifica tu dirección de email</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <MailCheckIcon className="h-12 w-12 text-blue-500" />
            
            <h2 className="text-xl font-semibold">Verificación requerida</h2>
            
            <p className="text-gray-600">
              Hemos enviado un enlace de verificación a <span className="font-medium">{email}</span>.
              Por favor revisa tu bandeja de entrada y haz clic en el enlace para verificar tu cuenta.
            </p>
            
            <div className="pt-4 w-full space-y-3">
              <Button 
                onClick={handleResendEmail}
                className="w-full gap-2"
                disabled={isResending}
              >
                {isResending ? (
                  <RefreshCwIcon className="h-4 w-4 animate-spin" />
                ) : (
                  <MailWarningIcon className="h-4 w-4" />
                )}
                Reenviar email de verificación
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={loginRedirect}
              >
                Volver al login
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </ThemeBackground>
  );
};

export default VerifyEmail;