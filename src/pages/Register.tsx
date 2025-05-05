import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { UserPlusIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import ThemeBackground from '@/components/ThemeBackground'; // Asegúrate de que la ruta sea correcta

const Register = () => {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [document_number, setDocument_number] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password_confirmation, setPassword_confirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    console.log('submit');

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
      firstname, lastname, email, password, password_confirmation, document_number
    }

    try {
      const success = await register(data);
      console.log("Register - register success:", success);
      
      if (success) {
        navigate('/verify-email', { 
          state: { email }, 
          replace: true 
        });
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
    <ThemeBackground className="flex flex-col justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full mx-auto px-4 min-h-screen    "
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Tarjeta de consumo</h1>
          <p className="text-gray-200 mt-2">Crea una cuenta para gestionar tu tarjeta de consumo</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="firstname" className="block text-sm font-medium text-gray-700">
                Nombres
              </label>
              <Input
                id="firstname"
                type="text"
                placeholder="Tu nombre"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                required
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="lastname" className="block text-sm font-medium text-gray-700">
                Apellidos
              </label>
              <Input
                id="lastname"
                type="text"
                placeholder="Tu apellido"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
                required
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="document_number" className="block text-sm font-medium text-gray-700">
                Cédula de identidad
              </label>
              <Input
                id="documentNumber"
                type="text"
                placeholder="CI"
                value={document_number}
                onChange={(e) => setDocument_number(e.target.value)}
                required
                className="w-full"
              />
            </div>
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
                required
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Contraseña
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">
                Confirmar contraseña
              </label>
              <Input
                id="password_confirmation"
                type="password"
                placeholder="••••••••"
                value={password_confirmation}
                onChange={(e) => setPassword_confirmation(e.target.value)}
                required
                className="w-full"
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
                <UserPlusIcon className="h-4 w-4" />
              )}
              Registrarse
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-gray-600">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="font-medium text-red-600 hover:underline">
              Inicia sesión
            </Link>
          </div>
        </div>
      </motion.div>
    </ThemeBackground>
  );
};

export default Register;