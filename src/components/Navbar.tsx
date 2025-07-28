import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { HOST_URL } from '@/config/config';
import { useAuth } from '@/contexts/AuthContext';
import UserAvatar from '@/components/UserAvatar';
import { LogOutIcon, LayoutDashboardIcon } from 'lucide-react';

const Navbar = () => {
  const logoUrl = `${HOST_URL}/vendor/adminlte/dist/img/DC-logo.jpeg`;
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="fixed top-0 left-0 right-0 z-50 p-4 bg-background/80 backdrop-blur-sm"
    >
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-red-600">
          <img
            src={logoUrl}
            alt="Mindful Wallet Logo"
            className="h-10 w-auto" // Ajustado tamaño del logo
          />
        </Link>
        <div className="space-x-2 flex items-center">
          {isAuthenticated && user ? (
            <>
              <span className="text-sm font-medium hidden sm:inline">
                Hola, {user.firstname || user.full_name}
              </span>
              <UserAvatar />
              <Button asChild variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                <Link to="/dashboard" title="Dashboard">
                  <LayoutDashboardIcon className="h-5 w-5 sm:mr-1" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={logout} title="Cerrar Sesión" className="text-red-600 hover:text-red-700">
                <LogOutIcon className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="text-red-600 hover:text-red-700">
                <Link to="/about-us">Únete</Link>
              </Button>
              <Button asChild className="bg-red-600 hover:bg-red-700">
                <Link to="/login">Iniciar Sesión</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;