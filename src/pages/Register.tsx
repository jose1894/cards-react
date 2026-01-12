import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { UserPlusIcon } from 'lucide-react';
import { useAuth } from '@/contexts/useAuth';
import ThemeBackground from '@/components/ThemeBackground';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const Register = () => {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [documentType, setDocumentType] = useState('V'); // Valor por defecto
  const [documentNumber, setDocumentNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password_confirmation, setPassword_confirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { register } = useAuth();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (password !== password_confirmation) {
      toast.error({
        title: 'Error en el registro',
        description: 'Las contraseñas no coinciden.',
      });
      setIsLoading(false);
      return;
    }
    
    const data = {
      firstname, 
      lastname, 
      email, 
      password, 
      password_confirmation, 
      document_type: documentType, // Usamos el valor del Select
      document_number: documentNumber, // Combinamos tipo y número
      phone_number: phoneNumber
    }

    const {success, errors, message } = await register(data);
    
    if (success) {
      toast.success({
        title: 'Registro exitoso',
        description: 'Por favor verifica tu email para continuar.',
      });
      navigate('/verify-email', { 
        state: { email }, 
        replace: true 
      });
      return;
    }

    if (errors) {
      Object.entries(errors).forEach(([field, messages]) => {
        setTimeout(()=>{
          toast.error({
              title: 'Error de validación',
              description: messages[0],
            })
          }, 2000);
      });
    } else {
      toast.error({
        title: 'Error!',
        description: message || 'No se pudo crear el registro',
      });
    }
    setIsLoading(false);
  };

  const handleDocumentNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Solo permitir números
    if (/^\d*$/.test(value)) {
      setDocumentNumber(value);
    }
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Solo permitir números (sin guiones ni espacios)
    if (/^\d*$/.test(value)) {
      setPhoneNumber(value);
    }
  };

  return (
    <ThemeBackground className="flex flex-col justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col justify-center min-h-screen max-w-md w-full mx-auto px-4 min-h-screen"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Tarjeta de consumo</h1>
          <p className="text-gray-600 mt-2">Crea una cuenta para gestionar tu tarjeta de consumo</p>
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
              <div className="flex gap-2">
                <Select value={documentType} onValueChange={setDocumentType}>
                  <SelectTrigger className="w-[80px]">
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="V">V</SelectItem>
                    <SelectItem value="E">E</SelectItem>
                    <SelectItem value="J">J</SelectItem>
                    <SelectItem value="G">G</SelectItem>
                    <SelectItem value="P">P</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  id="documentNumber"
                  type="text"
                  placeholder="Número"
                  value={documentNumber}
                  onChange={handleDocumentNumberChange}
                  required
                  className="w-full"
                  inputMode="numeric"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">
                Número de teléfono
              </label>
              <Input
                id="phone_number"
                type="tel"
                placeholder="Solo dígitos"
                value={phoneNumber}
                onChange={handlePhoneNumberChange}
                required
                className="w-full"
                inputMode="numeric"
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