
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { UserPlusIcon } from 'lucide-react';
import { users } from '@/lib/data';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Error en el registro',
        description: 'Las contraseñas no coinciden.',
      });
      setIsLoading(false);
      return;
    }

    // Simulación de registro
    setTimeout(() => {
      // Verificar si el usuario ya existe
      const existingUser = users.find((user) => user.email === email);
      
      if (existingUser) {
        toast({
          variant: 'destructive',
          title: 'Error en el registro',
          description: 'Este correo electrónico ya está registrado.',
        });
        setIsLoading(false);
        return;
      }
      
      // Crear nuevo usuario (simulado)
      const newUser = {
        id: `user${users.length + 1}`,
        name,
        email,
        password,
      };
      
      // En una aplicación real, aquí se enviarían los datos al backend
      users.push(newUser);
      
      // Guardar información de sesión
      localStorage.setItem('user', JSON.stringify(newUser));
      
      toast({
        title: 'Registro exitoso',
        description: '¡Bienvenido/a a Mi Línea de Crédito!',
      });
      
      navigate('/dashboard');
      setIsLoading(false);
    }, 1000);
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
              <label htmlFor="name" className="text-sm font-medium">
                Nombre completo
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Tu nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              <label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirmar contraseña
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
