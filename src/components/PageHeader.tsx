import React from 'react';
import { motion } from 'framer-motion';
import { MenuIcon, InfoIcon, LogOutIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import UserAvatar from '@/components/UserAvatar';
import { useAuth } from '@/contexts/useAuth';
import { useSidebar } from '@/contexts/SidebarContext';
import { useMediaQuery } from '@/hooks/use-media-query';

interface PageHeaderProps {
  children?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ children }) => {
  const { logout } = useAuth();
  const { toggleSidebar, toggleMobileSidebar } = useSidebar();
  const isMobile = useMediaQuery('(max-width: 768px)');

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="py-4 px-4 md:py-2 md:px-6 sticky top-0 bg-background z-40 border-b"
    >
      <div className="flex items-center justify-between">
        <button
          onClick={isMobile ? toggleMobileSidebar : toggleSidebar}
          className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
          aria-label="Abrir/Cerrar menú"
        >
          <MenuIcon className="h-5 w-5 text-foreground" />
        </button>

        <div className="flex flex-col items-center justify-center">
          {children}
        </div>

        <div className="flex items-center gap-2">
          <button
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
            aria-label="Información"
          >
            <InfoIcon className="h-5 w-5 text-foreground" />
          </button>
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            className="w-10 h-10 rounded-full"
            aria-label="Cerrar sesión"
          >
            <LogOutIcon className="h-5 w-5 text-foreground" />
          </Button>
          <UserAvatar />
        </div>
      </div>
    </motion.header>
  );
};

export default PageHeader;