import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';
import { MailIcon, ArrowLeftIcon } from 'lucide-react';
import ThemeBackground from '@/components/ThemeBackground';
import { useAuth } from '@/contexts/useAuth';

const PasswordRecovery = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { sendResetLink } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Aquí iría la lógica para enviar el correo de recuperación
      // Simulamos un retardo de red
      const response = await sendResetLink(email);
      
      setEmailSent(true);
      toast.success({
        title: 'Correo enviado',
        description: 'Hemos enviado un enlace de recuperación a tu correo electrónico.',
      });
    } catch (error: unknown) {
      if (axios.isAxiosError && axios.isAxiosError(error)) {
        console.error('PasswordRecovery error (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('PasswordRecovery error:', error.message);
      } else {
        console.error('PasswordRecovery error:', String(error));
      }
      toast.error({
        title: 'Error',
        description: 'Ocurrió un error al enviar el correo de recuperación.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemeBackground className="flex flex-col justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md flex flex-col min-h-screen mx-auto justify-center" 
        >
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold">
              {emailSent ? 'Revisa tu correo' : 'Recuperar contraseña'}
            </h1>
            <p className="mt-2 text-gray-600">
              {emailSent 
                ? 'Hemos enviado un enlace para restablecer tu contraseña.'
                : 'Ingresa tu correo electrónico para recibir un enlace de recuperación.'}
            </p>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            {!emailSent ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Correo electrónico
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full"
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full gap-2 bg-red-600 hover:bg-red-700" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="animate-spin">●</span>
                  ) : (
                    <MailIcon className="h-4 w-4" />
                  )}
                  Enviar enlace
                </Button>
              </form>
            ) : (
              <div className="text-center space-y-4">
                <div className="p-4 rounded-full bg-green-100 inline-block">
                  <MailIcon className="h-8 w-8 text-green-600" />
                </div>
                <p className="text-gray-600">
                  Si no recibes el correo, revisa tu carpeta de spam o intenta nuevamente.
                </p>
                <Button 
                  onClick={() => setEmailSent(false)}
                  className="w-full gap-2 bg-red-600 hover:bg-red-700"
                >
                  <MailIcon className="h-4 w-4" />
                  Reenviar enlace
                </Button>
              </div>
            )}
            
            <div className="mt-6 text-center text-sm text-gray-600">
              <Button 
                variant="link" 
                onClick={() => navigate(-1)}
                className="text-red-600 hover:underline"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-1" />
                Volver al inicio de sesión
              </Button>
            </div>
          </div>
        </motion.div>
    </ThemeBackground>
  );
};

export default PasswordRecovery;