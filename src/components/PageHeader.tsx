// PageHeader.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { MenuIcon, InfoIcon, LogOutIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import UserAvatar from '@/components/UserAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { useSidebar } from '@/contexts/SidebarContext';


interface PageHeaderProps {
  children: React.ReactNode; // Slot para contenido personalizado
}

const PageHeader: React.FC<PageHeaderProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { isSidebarCollapsed, toggleSidebar } = useSidebar();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="py-8 px-6 relative"
    >
      <div className="flex items-center justify-between mb-1">
        {/* Botón de Menú (Hamburger) */}
        <button
          onClick={toggleSidebar} // Alterna el estado del sidebar
          className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
          aria-label="Abrir/Cerrar menú"
        >
          <MenuIcon className="h-4 w-4 text-foreground" />
        </button>

        {/* Contenido personalizado */}
        <div className="flex flex-col items-center justify-center">
          {children}
        </div>

        {/* Botones adicionales */}
        <div className="flex items-center gap-2">
          <button
            className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
            aria-label="Información"
          >
            <InfoIcon className="h-4 w-4 text-foreground" />
          </button>
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            className="w-8 h-8 rounded-full"
            aria-label="Cerrar sesión"
          >
            <LogOutIcon className="h-4 w-4 text-foreground" />
          </Button>
          <UserAvatar />
        </div>
      </div>
    </motion.header>
  );
};

export default PageHeader;