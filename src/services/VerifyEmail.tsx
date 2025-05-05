
import axiosInstance from '@/config/axiosInstance';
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
      } catch (error) {
        navigate('/verification-error');
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  return <div>Verificando tu email...</div>;
};

export default VerifyEmail;