import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import axiosInstance from '@/config/axiosInstance';
import { User } from '@/lib/data';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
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
  const { toast } = useToast();

  // Comprobar si el usuario ya está autenticado al cargar la aplicación
  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        const storedUser = localStorage.getItem('user');
        console.log("AuthContext - Stored user:", storedUser);
        
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          console.log("AuthContext - Parsed user:", parsedUser);
          setUser(parsedUser);
        } else {
          console.log("AuthContext - No stored user found");
          setUser(null);
        }
      } catch (error) {
        console.error("AuthContext - Error checking auth:", error);
        localStorage.removeItem('user');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      const response = await axiosInstance.post('/auth/login', { email, password });
      
      // Verificar que la respuesta tenga la estructura esperada
      if (response?.data?.user) {
        // Guardar el usuario y el token
        localStorage.setItem('user', JSON.stringify(response.data.user));
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
        
        setUser(response.data.user);
        
        toast({
          title: 'Inicio de sesión exitoso',
          description: `Bienvenido/a de nuevo, ${response.data.user.name}`,
        });

        // Forzar la navegación después de establecer el usuario
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 100);
        
        setIsLoading(false);
        return true;
      } 
      
      throw new Error('Respuesta inválida del servidor');
      
    } catch (error) {
      console.error('Error durante el login:', error);
      toast({
        variant: 'destructive',
        title: 'Error de inicio de sesión',
        description: 'Credenciales inválidas o error de conexión.',
      });
      
      setIsLoading(false);
      return false;
    }
  };

  // Método de registro
  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    console.log("AuthContext - Register attempt for:", email);
    setIsLoading(true);
    
    return new Promise((resolve) => {
      // Simular una petición al servidor
      setTimeout(() => {
        try {
          const existingUser = (window as any).users?.find(
            (u: User) => u.email === email
          );
          
          if (existingUser) {
            console.log("AuthContext - Email already registered:", email);
            toast({
              variant: 'destructive',
              title: 'Error en el registro',
              description: 'Este correo electrónico ya está registrado.',
            });
            resolve(false);
          } else {
            const newUser = {
              id: `user${Date.now()}`,
              name,
              email,
              password,
            };
            
            // En una aplicación real, aquí se enviarían los datos al backend
            if (Array.isArray((window as any).users)) {
              (window as any).users.push(newUser);
              console.log("AuthContext - New user registered:", newUser);
            }
            
            setUser(newUser);
            localStorage.setItem('user', JSON.stringify(newUser));
            
            toast({
              title: 'Registro exitoso',
              description: '¡Bienvenido/a a Mi Línea de Crédito!',
            });
            
            resolve(true);
          }
        } catch (error) {
          console.error("AuthContext - Register error:", error);
          toast({
            variant: 'destructive',
            title: 'Error en el registro',
            description: 'Ha ocurrido un error inesperado. Por favor, inténtalo de nuevo.',
          });
          resolve(false);
        } finally {
          setIsLoading(false);
        }
      }, 1000);
    });
  };

  // Método de cierre de sesión
  const logout = () => {
    console.log("AuthContext - Logging out");
    localStorage.removeItem('user');
    setUser(null);
    toast({
      title: 'Sesión cerrada',
      description: 'Has cerrado sesión correctamente.',
    });
    navigate('/login');
  };

  const isAuthenticated = !!user;
  console.log("AuthContext - isAuthenticated:", isAuthenticated, "user:", user);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
