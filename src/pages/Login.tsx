import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LockIcon, LogInIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { login, isAuthenticated } = useAuth();

  // Para depuración
  console.log("Login - current location:", location);
  console.log("Login - redirect state:", location.state);
  console.log("Login - isAuthenticated:", isAuthenticated);

  // Efecto para redirigir si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/dashboard';
      console.log("Login - Already authenticated, redirecting to:", from);
      
      // Usar un pequeño tiempo de espera para asegurar que todo está cargado
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 100);
    }
  }, [isAuthenticated, navigate, location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log("Login - attempting login with:", email);
      const success = await login(email, password);
      
      console.log("Login - login success:", success);
      
      if (success) {
        // Obtener la ruta de redirección desde el estado de location o usar /dashboard por defecto
        const from = location.state?.from?.pathname || '/dashboard';
        console.log("Login - redirecting to:", from);
        
        // Forzar la navegación directamente después de login exitoso
        // No confiamos solo en el useEffect, también redirigimos aquí
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error("Login - error:", error);
      toast({
        variant: 'destructive',
        title: 'Error de inicio de sesión',
        description: 'Ocurrió un error durante el inicio de sesión.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full mx-auto px-4"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Mi Línea de Crédito</h1>
          <p className="text-muted-foreground mt-2">Inicia sesión para gestionar tu línea de crédito</p>
        </div>
        
        <div className="bg-card border rounded-lg shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Correo electrónico
              </label>
              <Input
                id="email"
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <label htmlFor="password" className="text-sm font-medium">
                  Contraseña
                </label>
                <Link to="/recuperar" className="text-sm text-primary hover:underline">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full gap-2" 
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
          <div className="mt-6 text-center text-sm">
            ¿No tienes una cuenta?{' '}
            <Link to="/registro" className="text-primary hover:underline">
              Regístrate
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
