
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
// import { User } from '@/lib/data';
import {User} from '@/types/User'
import axiosInstance from '@/config/axiosInstance';

interface RegisterCredentials {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  password_c: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: User) => void,
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  } 
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Comprobar si el usuario ya está autenticado al cargar la aplicación
  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        const storedUser = localStorage.getItem('user');
        
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        localStorage.removeItem('user');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser); // Actualiza el estado del usuario
    localStorage.removeItem('user');
    localStorage.setItem('user', JSON.stringify(updatedUser)); // Actualiza el localStorage
  };


  // Effect para manejar la navegación cuando el usuario cambia
  useEffect(() => {
    if (user && location.pathname === '/login') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate, location.pathname]);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      // Realizar la solicitud POST al endpoint de login usando Axios
      const response = await axiosInstance.post('/login', { email, password });
      
      // Verificar que la respuesta tenga la estructura esperada
      if (response && response.data && response.data.user) {
        // Guardar el usuario y el token
        localStorage.setItem('user', JSON.stringify(response.data.user));
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
        
        setUser(response.data.user);
        
        toast.success({
          title: 'Inicio de sesión exitoso',
          description: `Bienvenido/a de nuevo, ${response.data.user.full_name}`,
        });
        
        setIsLoading(false);
        return true;
      } 
      
      throw new Error('Respuesta inválida del servidor');
      
    } catch (error) {s
      console.error('Error durante el login:', error);
      toast.error({
        title: 'Error de inicio de sesión',
        description: 'Credenciales inválidas o error de conexión.',
      });
      
      setIsLoading(false);
      return false;
    }
  };

  // Método de registro
  const register = async (credentials: RegisterCredentials): Promise<boolean> => {
    setIsLoading(true);

    console.log('register')
    
    try {
      // Realizar la solicitud POST al endpoint de login usando Axios
      const response = await axiosInstance.post('/register', credentials);
      
      // Verificar que la respuesta tenga la estructura esperada
      if (response && response.data && response.data.user) {
        // Guardar el usuario y el token
        localStorage.setItem('user', JSON.stringify(response.data.user));
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
        
        setUser(response.data.user);
        
        toast.success({
          title: 'Inicio de sesión exitoso',
          description: `Bienvenido/a de nuevo, ${response.data.user.full_name}`,
        });
        
        setIsLoading(false);
        return true;
      } 
      
      throw new Error('Respuesta inválida del servidor');
      
    } catch (error) {
      console.error('Error durante el login:', error);
      toast.error({
        title: 'Error de inicio de sesión',
        description: 'Credenciales inválidas o error de conexión.',
      });
      
      setIsLoading(false);
      return false;
    }
    // });
  };

  // Método de cierre de sesión
  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    toast.success({
      title: 'Sesión cerrada',
      description: 'Has cerrado sesión correctamente.',
    });
    navigate('/login');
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
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
