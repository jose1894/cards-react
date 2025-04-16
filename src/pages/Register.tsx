
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { UserPlusIcon } from 'lucide-react';
// import { users } from '@/lib/data';
import { useAuth } from '@/contexts/AuthContext';

const Register = () => {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password_confirmation, setPassword_confirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const { register } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    console.log('submit')

    // Validar que las contraseñas coincidan
    if (password !== password_confirmation) {
      toast({
        variant: 'destructive',
        title: 'Error en el registro',
        description: 'Las contraseñas no coinciden.',
      });
      setIsLoading(false);
      return;
    }
    const data = {
      firstname, lastname, email, password, password_confirmation
    }

    try {
      const success = await register(data);
      console.log("Register - register success:", success);
      
      if (success) {
        console.log("Login - redirecting to: /dashboard");
        navigate('/dashboard', { replace: true });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error de inicio de sesión',
          description: 'Credenciales inválidas.',
        });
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
          <p className="text-muted-foreground mt-2">Crea una cuenta para gestionar tu línea de crédito</p>
        </div>
        
        <div className="bg-card border rounded-lg shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="firstname" className="text-sm font-medium">
                Nombres
              </label>
              <Input
                id="firstname"
                type="text"
                placeholder="Tu nombre"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="lastname" className="text-sm font-medium">
                Apellidos
              </label>
              <Input
                id="lastname"
                type="text"
                placeholder="Tu apellido"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
                required
              />
            </div>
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
              <label htmlFor="password" className="text-sm font-medium">
                Contraseña
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password_confirmation" className="text-sm font-medium">
                Confirmar contraseña
              </label>
              <Input
                id="password_confirmation"
                type="password"
                placeholder="••••••••"
                value={password_confirmation}
                onChange={(e) => setPassword_confirmation(e.target.value)}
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
                <UserPlusIcon className="h-4 w-4" />
              )}
              Registrarse
            </Button>
          </form>
          <div className="mt-6 text-center text-sm">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Inicia sesión
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
