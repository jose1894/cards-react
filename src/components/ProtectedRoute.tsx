import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import LoadingSpinner from '@/components/LoadingSpinner';

interface ProtectedRouteProps {
  requiresVerification?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  requiresVerification = true 
}) => {
  const { isAuthenticated, isLoading, user, emailVerified, checkEmailVerification } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }


  if (requiresVerification && !emailVerified && !user?.email_verified_at) {
    return <Navigate to="/verify-email" state={{ from: location }} replace />;
  }

  return <Outlet />; // Usamos Outlet en lugar de children
};

export default ProtectedRoute;