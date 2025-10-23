  import React, { useEffect, useState } from 'react';
  import { useSearchParams, useNavigate } from 'react-router-dom';
  import { useAuth } from '@/contexts/useAuth';
  import { motion } from 'framer-motion';
  import { CheckCircle2Icon, AlertCircleIcon, Loader2Icon, MailIcon } from 'lucide-react';
  import { Button } from '@/components/ui/button';
  import ThemeBackground from '@/components/ThemeBackground';
  import axios from 'axios';
  import axiosInstance from '@/config/axiosInstance';
import { id } from 'date-fns/locale';
import { Input } from '@/components/ui/input';

  const EmailVerified = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { setEmailVerified } = useAuth();
    const [status, setStatus] = useState<'loading'|'success'|'error'|'verification'>('verification');
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [form, setForm] = useState({
      id: '',
      hash: '',
      expires: '',
      signature: '',
      code: '',
    })
    
    useEffect(() => {
      const initValues = async () => {
        try {
          const values = {
            id: searchParams.get('id'),
            hash: searchParams.get('hash'),
            expires: searchParams.get('expires'),
            signature: searchParams.get('signature')
          };


          // Validar que existan todos los parámetros
          if (!values.id || !values.hash || !values.expires || !values.signature) {
            throw new Error('El enlace de verificación es inválido. Faltan parámetros requeridos.');
          }

          // Obtener parámetros de la URL
          setForm((prevData) => ({
            ...prevData,
            ...values
          }));


          // Construir la URL con los parámetros
        //   const verifyUrl = `/email/verify/${id}/${hash}/`;

        //   // Enviar la petición al backend
        //   const response = await axiosInstance.get(verifyUrl, { params: { expires, signature}});

        //   if (response.data.verified) {
        //     setEmailVerified(true);
        setStatus('verification');
            
        //     // Redirigir después de 3 segundos
        //     setTimeout(() => navigate('/dashboard'), 3000);
        //   } else {
        //     throw new Error('No se pudo verificar el email');
        //   }
      } catch (error: unknown) {
        setStatus('error');
        if (axios.isAxiosError(error)) {
          setErrorMessage(error.response?.data?.message || 'Error al verificar el email');
        } else if (error instanceof Error) {
          setErrorMessage(error.message || 'Error al verificar el email');
        } else {
          setErrorMessage('Error al verificar el email');
        }
      }
    };

    initValues();
  }, [searchParams, navigate, setEmailVerified]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setForm((prevData) => ({
          ...prevData,
          [name]: value,
        }));
    };
    

  const handleSubmitVerificationCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axiosInstance.post(
        `/auth/email/verify-code/${form.id}/${form.hash}`, 
        {
          code: form.code
        },
        {
          headers: {
            Authorization: `Bearer ${searchParams.get('token')}`
          },
          params: {
            expires: form.expires,
            signature: form.signature
          }
        }
      );

      if (response.data.verified) {
        setEmailVerified(true);
        setStatus('success');
        setTimeout(() => navigate('/dashboard'), 3000);
      } else {
        throw new Error(response.data.message || 'Código de verificación inválido');
      }
    } catch (error: unknown) {
      setStatus('error');
      if (axios.isAxiosError(error)) {
        setErrorMessage(error.response?.data?.message || 'Error al verificar el código');
      } else if (error instanceof Error) {
        setErrorMessage(error.message || 'Error al verificar el código');
      } else {
        setErrorMessage('Error desconocido al verificar el código');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

    return (
      <ThemeBackground className="flex flex-col justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-center max-w-md w-full mx-auto px-4 min-h-screen"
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

            {status === 'verification' && (
              <div className="flex flex-col items-center py-8 text-center">
                <MailIcon className="h-12 w-12 text-blue-500 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Verificación de Email</h2>
                <p className="text-gray-600 mb-6">
                  Por favor ingresa el código de verificación que recibiste en tu correo electrónico.
                </p>
                
                <form onSubmit={handleSubmitVerificationCode} className="w-full">
                  <div className="mb-4">
                    <Input
                      type="text"
                      name='code'
                      value={form.code}
                      onChange={handleInputChange}
                      placeholder="Código de verificación"
                      className="text-center"
                      required
                    />
                  </div>
                  <Button 
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
                        Verificando...
                      </>
                    ) : 'Verificar Código'}
                  </Button>
                </form>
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