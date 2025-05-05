import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { CheckCircle2Icon, AlertCircleIcon, Loader2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ThemeBackground from '@/components/ThemeBackground';
import axios from 'axios';
import axiosInstance from '@/config/axiosInstance';

const EmailVerified = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setEmailVerified } = useAuth();
  const [status, setStatus] = useState<'loading'|'success'|'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        // Obtener parámetros de la URL
        const id = searchParams.get('id');
        const hash = searchParams.get('hash');
        const expires = searchParams.get('expires');
        const signature = searchParams.get('signature');

        // Validar que existan todos los parámetros
        if (!id || !hash || !expires || !signature) {
          throw new Error('El enlace de verificación es inválido. Faltan parámetros requeridos.');
        }

        console.log('email verificado');

        // Construir la URL con los parámetros
        const verifyUrl = `/email/verify/${id}/${hash}/`;

        // Enviar la petición al backend
        const response = await axiosInstance.get(verifyUrl, { params: { expires, signature}});

        if (response.data.verified) {
          setEmailVerified(true);
          setStatus('success');
          
          // Redirigir después de 3 segundos
          setTimeout(() => navigate('/dashboard'), 3000);
        } else {
          throw new Error('No se pudo verificar el email');
        }
      } catch (error) {
        setStatus('error');
        if (axiosInstance.isAxiosError(error)) {
          setErrorMessage(error.response?.data?.message || 'Error al verificar el email');
        } else {
          setErrorMessage(error.message || 'Error al verificar el email');
        }
      }
    };

    verifyEmail();
  }, [searchParams, navigate, setEmailVerified]);

  return (
    <ThemeBackground className="flex flex-col justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full mx-auto px-4 min-h-screen"
      >
        <div className="bg-white rounded-lg shadow-lg p-6">
          {status === 'loading' && (
            <div className="flex flex-col items-center py-8">
              <Loader2Icon className="h-8 w-8 animate-spin text-blue-500 mb-4" />
              <p className="text-gray-600">Verificando tu dirección de email...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center py-8 text-center">
              <CheckCircle2Icon className="h-12 w-12 text-green-500 mb-4" />
              <h2 className="text-xl font-semibold mb-2">¡Email verificado con éxito!</h2>
              <p className="text-gray-600 mb-4">
                Tu dirección de email ha sido verificada correctamente.
              </p>
              <p className="text-sm text-gray-500">
                Serás redirigido automáticamente al dashboard...
              </p>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center py-8 text-center">
              <AlertCircleIcon className="h-12 w-12 text-red-500 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Error en la verificación</h2>
              <p className="text-gray-600 mb-6">{errorMessage}</p>
              
              <Button 
                onClick={() => navigate('/verify-email')}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Intentar nuevamente
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </ThemeBackground>
  );
};

export default EmailVerified;