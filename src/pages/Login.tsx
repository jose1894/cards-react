import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LogInIcon } from 'lucide-react';
import { useAuth } from '@/contexts/useAuth';
import { useZone } from '@/contexts/useZone';
import ThemeBackground from '@/components/ThemeBackground';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { login } = useAuth();
  const navigate = useNavigate();
  const { selectedZone } = useZone();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const success = await login(email, password);
      
      if (success) {
        // Redirección centralizada la maneja AuthProvider (evitar navegación local aquí)
        return;
      } else {
        toast.error({
          title: 'Error de inicio de sesión',
          description: 'Credenciales inválidas.',
        });
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Login - error (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Login - error:', error.message);
      } else {
        console.error('Login - error:', String(error));
      }
      toast.error({
        title: 'Error de inicio de sesión',
        description: 'Ocurrió un error durante el inicio de sesión.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemeBackground className="flex flex-col justify-center">

      {/* Contenido principal */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md px-4 flex flex-col justify-center min-h-screen mx-auto" 
        >
          <div className="text-center">
            <h1 className="text-3xl font-bold">Inicia Sesión</h1>
            <p className="mt-2 text-gray-600">Accede a tu cuenta para gestionar tu tarjeta de consumo</p>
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
                <div className="flex justify-between">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Contraseña
                  </label>
                  <Link to="/recovery" className="text-sm text-red-600 hover:underline">
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                  <LogInIcon className="h-4 w-4" />
                )}
                Iniciar sesión
              </Button>
            </form>
            <div className="mt-6 text-center text-sm text-gray-600">
              ¿No tienes una cuenta?{' '}
              <Link to="/register" className="font-medium text-red-600 hover:underline">
                Regístrate
              </Link>
            </div>
          </div>
        </motion.div>
    </ThemeBackground>
  );
};

export default Login;