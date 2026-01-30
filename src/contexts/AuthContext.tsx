import React, { useEffect, useState, ReactNode, useCallback } from 'react';
import { useZone } from '@/contexts/useZone';
import { ZONES_SESSION_KEY } from '@/contexts/ZoneContext';
import { PRESERVE_ZONE_ON_LOGOUT } from '@/config/config';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { User } from '@/types/User';
import axios from 'axios';
import axiosInstance from '@/config/axiosInstance';
import { AuthContext as AuthContextValue } from './AuthContextValue';

interface RegisterCredentials {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  // Backend and callers use password_confirmation in the forms; accept both for compatibility
  password_confirmation?: string;
  password_c?: string;
  // Nuevo campo para registro
  phone_number?: string;
}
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
  register: (credentials: RegisterCredentials) => Promise<{ success: boolean; errors?: Record<string, string[]>; message?: string }>;
  logout: () => void;
  updateUser: (user: User) => void;
  checkEmailVerification: () => Promise<boolean>;
  resendVerificationEmail: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
  emailVerified: boolean;
  setEmailVerified: (verified: boolean) => void;
  sendResetLink: (email: string) => Promise<{ success: boolean; message?: string }>;
  resetPassword: (data: ResetPassword) => Promise<{ success: boolean; message?: string; errors?: unknown }>;
  changePassword: (data: ChangePassword) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = AuthContextValue as unknown as React.Context<AuthContextType | undefined>;

type MaybeUser = User & { force_password_change?: number | string | boolean; email_verified_at?: string | null; full_name?: string };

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
  // useZone is safe to call here because ZoneProvider wraps AuthProvider in App.tsx
  const { selectedZone } = useZone();

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        const storedUser = localStorage.getItem('user');
        const storedEmailVerified = localStorage.getItem('emailVerified') === 'true';

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setEmailVerifiedState(storedEmailVerified || !!parsedUser.email_verified_at);
        } else {
          setUser(null);
          setEmailVerifiedState(false);
        }
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          console.error('Error checking auth (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
        } else if (error instanceof Error) {
          console.error('Error checking auth:', error.message);
        } else {
          console.error('Error checking auth:', String(error));
        }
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
    if (user) {
      const updatedUser = { ...user, email_verified_at: verified ? new Date().toISOString() : null } as User & { email_verified_at?: string | null };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  }, [user]);

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    if (updatedUser.email_verified_at) {
      setEmailVerifiedState(true);
      localStorage.setItem('emailVerified', 'true');
    }
  };

  const logout = useCallback(() => {
    // Limpiar datos de sesión y almacenamiento local.
    if (PRESERVE_ZONE_ON_LOGOUT) {
      // Preservar la zona seleccionada: eliminar solo claves relacionadas con auth
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('emailVerified');
      // No tocar sessionStorage[selected_zone]
      // Pero eliminar otras session keys si es necesario (no hacemos clear)
    } else {
      localStorage.clear();
      sessionStorage.clear();
    }
    if ('caches' in window) {
      caches.keys().then((names) => {
        for (const name of names) caches.delete(name);
      });
    }
    setUser(null);
    setEmailVerifiedState(false);
    toast.success({ title: 'Sesión cerrada', description: 'Has cerrado sesión correctamente.' });
    navigate('/login');
  }, [navigate, toast]);

  useEffect(() => {
    let logoutTimer: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(logoutTimer);
      logoutTimer = setTimeout(() => {
        if (localStorage.getItem('user')) {
          logout();
          toast.error({ title: 'Sesión Expirada', description: 'Tu sesión ha expirado por inactividad.' });
        }
      }, 3 * 60 * 1000);
    };

    const activityEvents: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'scroll', 'click'];

    const setupActivityListeners = () => activityEvents.forEach((event) => window.addEventListener(event, resetTimer));
    const cleanupActivityListeners = () => activityEvents.forEach((event) => window.removeEventListener(event, resetTimer));

    if (user) {
      resetTimer();
      setupActivityListeners();
    }

    return () => {
      clearTimeout(logoutTimer);
      cleanupActivityListeners();
    };
  }, [user, logout, toast]);

  useEffect(() => {
    if (user) {
      const maybe = user as MaybeUser;
      const forceChange = parseInt(String(maybe.force_password_change || 0));
      // Si se fuerza cambio de contraseña, garantizar navegación hacia change-password
      if (forceChange && location.pathname !== '/reset-password') {
        navigate('/change-password', { replace: true });
        return;
      }

      // Priorizar verificación de email antes que seleccionar zona,
      // permitiendo acceso a la ruta de confirmación '/email-verified'
      if (
        !emailVerified &&
        location.pathname !== '/verify-email' &&
        location.pathname !== '/email-verified'
      ) {
        navigate('/verify-email', { replace: true });
        return;
      }

      // Si ya está verificado pero el perfil está incompleto, dirigir a /profile
      const profileComplete = Boolean(
        maybe?.firstname &&
        maybe?.lastname &&
        maybe?.document_type &&
        maybe?.document_number &&
        maybe?.phone_number
      );

      if (emailVerified && !profileComplete && location.pathname !== '/profile') {
        navigate('/profile', { replace: true });
        return;
      }

      // Si verificado pero no hay zona seleccionada, dirigir a selección de zona
      if (emailVerified && profileComplete && !selectedZone && location.pathname !== '/zones') {
        navigate('/zones', { replace: true });
        return;
      }

      // Si estamos en la página de login y no hay forceChange, navegar al dashboard
      if (!forceChange && location.pathname === '/login') {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate, location.pathname, selectedZone, emailVerified]);

  const checkEmailVerification = async (): Promise<boolean> => {
    try {
      const response = await axiosInstance.get('/auth/email/verified');
      const verified = response.data?.verified || false;
      setEmailVerified(verified);
      return verified;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error checking email verification (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error checking email verification:', error.message);
      } else {
        console.error('Error checking email verification:', String(error));
      }
      return false;
    }
  };

  const resendVerificationEmail = async (): Promise<void> => {
    try {
      await axiosInstance.post('/auth/email/resend');
      toast.success({ title: 'Email reenviado', description: 'Hemos enviado un nuevo enlace de verificación a tu correo.' });
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error resending verification email (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error resending verification email:', error.message);
      } else {
        console.error('Error resending verification email:', String(error));
      }
      toast.error({ title: 'Error', description: 'No pudimos reenviar el email de verificación.' });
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
        if (response.data.token) localStorage.setItem('token', response.data.token);
        setUser(userData);
        const maybe = userData as MaybeUser;
        setEmailVerifiedState(!!maybe.email_verified_at);
        localStorage.setItem('emailVerified', String(!!maybe.email_verified_at));
        toast.success({ title: 'Inicio de sesión exitoso', description: `Bienvenido/a de nuevo, ${maybe.full_name ?? ''}` });
        // Redirección priorizando verificación de email
        if (!maybe.email_verified_at) {
          navigate('/verify-email', { replace: true });
        } else {
          const profileComplete = Boolean(
            maybe?.firstname &&
            maybe?.lastname &&
            maybe?.document_type &&
            maybe?.document_number &&
            maybe?.phone_number
          );
          if (!profileComplete) {
            navigate('/profile', { replace: true });
          } else {
            const storedZone = sessionStorage.getItem(ZONES_SESSION_KEY);
            if (!storedZone) navigate('/zones', { replace: true });
            else navigate('/dashboard', { replace: true });
          }
        }
        return true;
      }
      throw new Error('Respuesta inválida del servidor');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error durante el login (axios):', { status: error.response?.status, data: error.response?.data, message: error.message });
      } else if (error instanceof Error) {
        console.error('Error durante el login:', error.message);
      } else {
        console.error('Error durante el login:', String(error));
      }
      toast.error({ title: 'Error de inicio de sesión', description: 'Credenciales inválidas o error de conexión.' });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<{ success: boolean; errors?: Record<string, string[]>; message?: string }> => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.post('/register', credentials);
      if (response?.data?.user) {
        const userData = response.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        if (response.data.token) localStorage.setItem('token', response.data.token);
        setUser(userData);
        setEmailVerifiedState(false);
        localStorage.setItem('emailVerified', 'false');
        // Después del registro, dirigir a verificación de email primero
        navigate('/verify-email', { replace: true });
        return { success: true, message: 'Por favor verifica tu email para continuar.' };
      }
      throw new Error('Respuesta inválida del servidor');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        if (data?.errors) return { success: false, errors: data.errors as Record<string, string[]> };
        return { success: false, message: (data?.message as string) || 'Error al intentar registrar el usuario' };
      }
      if (error instanceof Error) return { success: false, message: error.message };
      return { success: false, message: 'Error al intentar registrar el usuario' };
    } finally {
      setIsLoading(false);
    }
  };

  const sendResetLink = async (email: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await axiosInstance.post('/forgot-password', { email });
      if (response?.data?.success) return { success: true, message: response.data.message };
      return { success: false, message: response?.data?.message || 'Error al enviar enlace' };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        return { success: false, message: (data?.message as string) || 'Error al enviar enlace' };
      }
      return { success: false, message: error instanceof Error ? error.message : 'Error al enviar enlace' };
    }
  };

  const resetPassword = async (data: ResetPassword): Promise<{ success: boolean; message?: string; errors?: unknown }> => {
    try {
      const response = await axiosInstance.post('/reset-password', data);
      if (response?.data?.success) return { success: true, errors: response.data.message };
      return { success: false, message: response?.data?.message || 'Error al restablecer contraseña' };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        return { success: false, message: (data?.message as string) || 'Error al restablecer contraseña' };
      }
      return { success: false, message: error instanceof Error ? error.message : 'Error al restablecer contraseña' };
    }
  };

  const changePassword = async (data: ChangePassword): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await axiosInstance.post('auth/change-password', data);
      if (response?.data?.success) return { success: true, message: response.data.message };
      return { success: false, message: response?.data?.message || 'Error al cambiar la contraseña' };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as Record<string, unknown> | undefined;
        return { success: false, message: (data?.message as string) || 'Error al cambiar la contraseña' };
      }
      return { success: false, message: error instanceof Error ? error.message : 'Error al cambiar la contraseña' };
    }
  };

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

export default AuthContext;