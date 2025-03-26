
import React, { useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Para depuración
  console.log("ProtectedRoute - isAuthenticated:", isAuthenticated);
  console.log("ProtectedRoute - isLoading:", isLoading);
  console.log("ProtectedRoute - current location:", location.pathname);
  console.log("ProtectedRoute - user:", user);
  
  // Verificar autenticación con efecto para asegurar navegación
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      console.log("ProtectedRoute - Effect: not authenticated, redirecting to login");
      navigate('/login', { state: { from: location } });
    }
  }, [isAuthenticated, isLoading, navigate, location]);
  
  if (isLoading) {
    // Mostrar un indicador de carga mientras se verifica la autenticación
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }
  
  if (!isAuthenticated) {
    // Redirigir al login si no está autenticado
    console.log("ProtectedRoute - redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  console.log("ProtectedRoute - rendering children");
  return <>{children}</>;
};

export default ProtectedRoute;
