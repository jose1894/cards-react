import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LogInIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import ThemeBackground from '@/components/ThemeBackground';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    console.log("Login - attempting login with:", email);

    try {
      const success = await login(email, password);
      console.log("Login - login success:", success);
      
      if (success) {
        console.log("Login - redirecting to: /dashboard");
        navigate('/dashboard', { replace: true });
      } else {
        toast.error({
          title: 'Error de inicio de sesión',
          description: 'Credenciales inválidas.',
        });
      }
    } catch (error) {
      console.error("Login - error:", error);
      toast.error({
        title: 'Error de inicio de sesión',
        description: 'Ocurrió un error durante el inicio de sesión.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemeBackground className="flex items-center justify-center">

      {/* Contenido principal */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white">Inicia Sesión</h1>
            <p className="mt-2 text-gray-200">Accede a tu cuenta para gestionar tu tarjeta de consumo</p>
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
                  <Link to="/recuperar" className="text-sm text-red-600 hover:underline">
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
              <Link to="/registro" className="font-medium text-red-600 hover:underline">
                Regístrate
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </ThemeBackground>
  );
};

export default Login;