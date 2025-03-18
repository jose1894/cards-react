
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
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

  // Comprobar si el usuario ya está autenticado
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    return new Promise((resolve) => {
      // Simular una petición al servidor
      setTimeout(() => {
        // Buscar usuario en los datos simulados (en una app real esto sería una llamada a la API)
        const foundUser = (window as any).users?.find(
          (u: User) => u.email === email && u.password === password
        );
        
        if (foundUser) {
          setUser(foundUser);
          localStorage.setItem('user', JSON.stringify(foundUser));
          toast({
            title: 'Inicio de sesión exitoso',
            description: `Bienvenido/a de nuevo, ${foundUser.name}`,
          });
          resolve(true);
        } else {
          toast({
            variant: 'destructive',
            title: 'Error de inicio de sesión',
            description: 'Credenciales incorrectas. Por favor, inténtalo de nuevo.',
          });
          resolve(false);
        }
        
        setIsLoading(false);
      }, 1000);
    });
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    return new Promise((resolve) => {
      // Simular una petición al servidor
      setTimeout(() => {
        const existingUser = (window as any).users?.find(
          (u: User) => u.email === email
        );
        
        if (existingUser) {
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
          }
          
          setUser(newUser);
          localStorage.setItem('user', JSON.stringify(newUser));
          
          toast({
            title: 'Registro exitoso',
            description: '¡Bienvenido/a a Mi Línea de Crédito!',
          });
          
          resolve(true);
        }
        
        setIsLoading(false);
      }, 1000);
    });
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    toast({
      title: 'Sesión cerrada',
      description: 'Has cerrado sesión correctamente.',
    });
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
