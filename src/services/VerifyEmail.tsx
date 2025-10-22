
import axiosInstance from '@/config/axiosInstance';
import axios from 'axios';
import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await axiosInstance.get('/auth/email/verify', {
          params: {
            id: searchParams.get('id'),
            hash: searchParams.get('hash'),
            expires: searchParams.get('expires'),
            signature: searchParams.get('signature'),
          }
        });
        
        if (response.data.verified) {
          navigate('/email-verified');
        }
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          const data = error.response?.data as Record<string, unknown> | undefined;
          console.error('VerifyEmail service error:', data || error.message);
        } else if (error instanceof Error) {
          console.error('VerifyEmail service error:', error.message);
        } else {
          console.error('VerifyEmail service error:', error);
        }
        navigate('/verification-error');
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  return <div>Verificando tu email...</div>;
};

export default VerifyEmail;