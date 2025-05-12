import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LockIcon, MailIcon } from 'lucide-react';
import ThemeBackground from '@/components/ThemeBackground';
import axiosInstance from '@/config/axiosInstance';
import { useAuth } from '@/contexts/AuthContext';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== passwordConfirmation) {
      toast.error({
        title: 'Error',
        description: 'Las contraseñas no coinciden',
      });
      return;
    }

    setIsLoading(true);

    try {

      const response = await resetPassword({
        email,
        password,
        password_confirmation: passwordConfirmation,
        token
      });


      if (response?.success) {
        toast.success({
          title: 'Contraseña actualizada',
          description: 'Tu contraseña ha sido actualizada correctamente. Ahora puedes iniciar sesión.',
        });
        navigate('/login');
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast.error({
        title: 'Error',
        description: error.response?.email?.[0] || 'Ocurrió un error al actualizar la contraseña',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemeBackground className="flex items-center justify-center">
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white">Restablecer contraseña</h1>
            <p className="mt-2 text-gray-200">Ingresa tu nueva contraseña</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6">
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
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Nueva contraseña
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full"
                  required
                  minLength={8}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="passwordConfirmation" className="block text-sm font-medium text-gray-700">
                  Confirmar nueva contraseña
                </label>
                <Input
                  id="passwordConfirmation"
                  type="password"
                  placeholder="••••••••"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  className="w-full"
                  required
                  minLength={8}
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
                  <LockIcon className="h-4 w-4" />
                )}
                Restablecer contraseña
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </ThemeBackground>
  );
};

export default ResetPassword;