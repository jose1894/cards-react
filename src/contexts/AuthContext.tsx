import React, { useEffect, useState, ReactNode, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { User } from '@/types/User';
import axiosInstance from '@/config/axiosInstance';

interface RegisterCredentials {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  // Backend and callers use password_confirmation in the forms; accept both for compatibility
  password_confirmation?: string;
  password_c?: string;
}

// Asumiendo que el tipo User en '@/types/User' incluye:
// interface User {
//   force_password_change?: boolean; // O solo force_password_change: boolean; si siempre está presente
// }
interface ResetPassword {
  email: string;
  password: string;
  password_confirmation: string;
  token: string;
 }
interface ChangePassword {
  password: string;
  password_confirmation: string;
  current_password: string;
 }

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<{success: boolean;errors?: Record<string, string[]>;message?: string;}>;
  logout: () => void;
  updateUser: (user: User) => void;
  checkEmailVerification: () => Promise<boolean>;
  resendVerificationEmail: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
  emailVerified: boolean;
  setEmailVerified: (verified: boolean) => void;
  sendResetLink: (email: string) => object;
  resetPassword: (data: ResetPassword) => object;
  changePassword: (data: ChangePassword) => object;
}

import { AuthContext as AuthContextValue } from './AuthContextValue';

// Re-export the hook from this module so imports that target
// '@/contexts/AuthContext' (or the file directly) can access it.
export { useAuth } from './useAuth';

// Re-export the provider under the same file but keep the hook in `useAuth.ts`.
const AuthContext = AuthContextValue as unknown as React.Context<AuthContextType | undefined>;

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [emailVerified, setEmailVerifiedState] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Comprobar si el usuario ya está autenticado al cargar la aplicación
  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        const storedUser = localStorage.getItem('user');
        const storedEmailVerified = localStorage.getItem('emailVerified') === 'true';
        
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setEmailVerifiedState(storedEmailVerified || parsedUser.email_verified_at !== null);
        } else {
          setUser(null);
          setEmailVerifiedState(false);
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        localStorage.removeItem('user');
        localStorage.removeItem('emailVerified');
        setUser(null);
        setEmailVerifiedState(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const setEmailVerified = useCallback((verified: boolean) => {
    setEmailVerifiedState(verified);
    localStorage.setItem('emailVerified', String(verified));
    // Actualizar también en el objeto user si existe
    if (user) {
      const updatedUser = { ...user, email_verified_at: verified ? new Date().toISOString() : null };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }

  }, [user]);


  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    // Actualizar estado de verificación si cambia
    if (updatedUser.email_verified_at) {
      setEmailVerifiedState(true);
      localStorage.setItem('emailVerified', 'true');
    }
  };

  const logout = useCallback(() => {
    // Limpiar localStorage y sessionStorage completamente
    localStorage.clear();
    sessionStorage.clear();
    // Limpiar cache de la app si existe
    if ('caches' in window) {
      caches.keys().then(function(names) {
        for (const name of names) caches.delete(name);
      });
    }
    setUser(null);
    setEmailVerifiedState(false);
    toast.success({
      title: 'Sesión cerrada',
      description: 'Has cerrado sesión correctamente.',
    });
    navigate('/login');
  }, [navigate, toast]);

  useEffect(() => {
    let logoutTimer: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(logoutTimer);
      logoutTimer = setTimeout(() => {
        // Solo cerrar sesión si hay un usuario autenticado
        if (localStorage.getItem('user')) {
          logout();
          toast.error({
            title: 'Sesión Expirada',
            description: 'Tu sesión ha expirado por inactividad.',
          });
        }
      }, 3 * 60 * 1000); // 3 minutos
    };

    const activityEvents: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'scroll', 'click'];

    const setupActivityListeners = () => {
      activityEvents.forEach(event => {
        window.addEventListener(event, resetTimer);
      });
    };

    const cleanupActivityListeners = () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
    };

    // Iniciar el temporizador y los listeners solo si hay un usuario
    if (user) {
      resetTimer();
      setupActivityListeners();
    }

    // Limpieza al desmontar el componente o cuando el usuario cambia
    return () => {
      clearTimeout(logoutTimer);
      cleanupActivityListeners();
    };
  }, [user, logout, toast]);

  // Effect para manejar la navegación cuando el usuario cambia
  useEffect(() => {
    if (user) {      // Si se fuerza el cambio de contraseña y no estamos ya en la página de reset
      if (parseInt(String(user.force_password_change)) && location.pathname !== '/reset-password') {
        navigate('/change-password', { replace: true });
      } 
      // Si no se fuerza el cambio y estamos en la página de login, redirigir al dashboard
      else if (!parseInt(String(user.force_password_change)) && location.pathname === '/login') {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate, location.pathname]);

  const checkEmailVerification = async (): Promise<boolean> => {
    try {
      const response = await axiosInstance.get('/auth/email/verified');
      const verified = response.data?.verified || false;
      setEmailVerified(verified);
      return verified;
    } catch (error) {
      console.error('Error checking email verification:', error);
      return false;
    }
  };

  const resendVerificationEmail = async (): Promise<void> => {
    try {
      await axiosInstance.post('/auth/email/resend');
      toast.success({
        title: 'Email reenviado',
        description: 'Hemos enviado un nuevo enlace de verificación a tu correo.',
      });
    } catch (error) {
      console.error('Error resending verification email:', error);
      toast.error({
        title: 'Error',
        description: 'No pudimos reenviar el email de verificación.',
      });
      throw error;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      const response = await axiosInstance.post('/login', { email, password });
      
      if (response?.data?.user) {
        const userData = response.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
        
        setUser(userData);
        setEmailVerifiedState(!!userData.email_verified_at);
        localStorage.setItem('emailVerified', String(!!userData.email_verified_at));
        
        toast.success({
          title: 'Inicio de sesión exitoso',
          description: `Bienvenido/a de nuevo, ${userData.full_name}`,
        });
        
        return true;
      }
      
      throw new Error('Respuesta inválida del servidor');
    } catch (error) {
      console.error('Error durante el login:', error);
      toast.error({
        title: 'Error de inicio de sesión',
        description: 'Credenciales inválidas o error de conexión.',
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<{
    success: boolean;
    errors?: Record<string, string[]>;
    message?: string;
  }> => {
    setIsLoading(true);
    
    try {
      const response = await axiosInstance.post('/register', credentials);
      
      if (response?.data?.user) {
        const userData = response.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
        
        setUser(userData);
        setEmailVerifiedState(false);
        localStorage.setItem('emailVerified', 'false');
        
        // toast.success({
        //   title: 'Registro exitoso',
        //   description: 'Por favor verifica tu email para continuar.',
        // });
        
        return {
          success: true,
          message: 'Por favor verifica tu email para continuar.',
        };
      }
      
      throw new Error('Respuesta inválida del servidor');
    } catch (error) {
      if (error.response?.data?.errors) {
        // Retornamos los errores de validación para manejarlos en el componente
        return {
          success: false,
          errors: error.response.data.errors
        };
      }

      // Error genérico
      return {
        success: false,
        message: error.response?.data?.message || 'Error al intentar registrar el usuario'
      };
      // toast.error({
      //   title: 'Error de registro',
      //   description: error?.message || 'Ocurrió un error durante el registro. Por favor intenta nuevamente.',
      // });
      // return false;
    } finally {
      setIsLoading(false);
    }
  };

  

  const sendResetLink = async (email) => {
    const response = await axiosInstance.post('/forgot-password', { email });

    if (response?.data?.success) {
        return {
          success: true,
          message: response?.data?.message
        };
    }

    return {
      success: false,
      message: response?.data?.message || 'Error al intentar registrar el usuario'
    };
  }

  const resetPassword = async (data: ResetPassword) => {
    const response = await axiosInstance.post('/reset-password', data);
    if (response?.data?.success) {
      return {
        success: true,
        errors: response?.data?.message
      };
    }

    return {
      success: false,
      message: response?.data?.message || 'Error al intentar registrar el usuario'
    };
  }

  const changePassword = async (data: ChangePassword) => {
    const response = await axiosInstance.post('auth/change-password', data);
    
    if (response?.data?.success) {
      return {
        success: true,
        message: response?.data?.message // Cambiado de errors a message para consistencia
      };
    }

    return {
      success: false,
      message: response?.data?.message || 'Error al cambiar la contraseña' // Mensaje de error más específico
    };
  }

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated,
        isLoading,
        updateUser,
        checkEmailVerification,
        resendVerificationEmail,
        emailVerified,
        setEmailVerified,
        sendResetLink,
        resetPassword,
        changePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};