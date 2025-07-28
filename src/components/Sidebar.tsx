import React from 'react';
import { Link } from 'react-router-dom';
import { LogOutIcon, UserIcon, HomeIcon, LayoutDashboardIcon, Hash } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { HOST_URL } from '@/config/config';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  isCollapsed: boolean;
  isMobile: boolean;
  onClose?: () => void;
}

const Sidebar = ({ isCollapsed, isMobile, onClose }: SidebarProps) => {
  const { logout } = useAuth();
  const logoUrl = `${HOST_URL}/vendor/adminlte/dist/img/DC-logo.jpeg`;

  const mobileVariants = {
    hidden: { x: '-100%', opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1,
      transition: { 
        type: 'spring', 
        stiffness: 300,
        damping: 30,
        duration: 0.3
      }
    },
    exit: { 
      x: '-100%', 
      opacity: 0,
      transition: { 
        ease: 'easeInOut', 
        duration: 0.2 
      }
    }
  };

  const desktopVariants = {
    collapsed: { width: 80 },
    expanded: { width: 256 }
  };

  const itemVariants = {
    open: {
      opacity: 1,
      x: 0,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    },
    closed: { opacity: 0, x: -20 }
  };

  const sidebarContent = (
    <div className={cn(
      'min-h-screen bg-white flex flex-col border-r',
      isMobile ? 'w-64 fixed inset-y-0 left-0 z-50 shadow-xl' : 'relative',
      !isMobile && isCollapsed ? 'w-20' : 'w-64'
    )}>
      <div className="flex items-center justify-center my-8">
        <div className="text-center">
          <motion.img
            src={logoUrl}
            alt="Logo"
            className="w-16 h-16 mx-auto border-2 border-white rounded-full"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.1 }}
          />
          {(!isCollapsed || isMobile) && (
            <motion.h2 
              className="text-lg font-bold mt-2"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Dist. del <b>CENTRO</b>
            </motion.h2>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p  x-2">
        <ul className="space-y-2">
          <motion.li
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-red-600 hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
              onClick={onClose}
            >
              <HomeIcon className="h-5 w-5" />
              {(!isCollapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Inicio
                </motion.span>
              )}
            </Link>
          </motion.li>
          
          <motion.li
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/dashboard"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-red-600 hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
              onClick={onClose}
            >
              <LayoutDashboardIcon className="h-5 w-5" />
              {(!isCollapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  Dashboard
                </motion.span>
              )}
            </Link>
          </motion.li>
          
          <motion.li
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/profile"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-red-600 hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
              onClick={onClose}
            >
              <UserIcon className="h-5 w-5" />
              {(!isCollapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Perfil
                </motion.span>
              )}
            </Link>
          </motion.li>

          <motion.li
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/change-password"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-red-600 hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
              onClick={onClose}
            >
              <Hash className="h-5 w-5" />
              {(!isCollapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Cambiar Contraseña
                </motion.span>
              )}
            </Link>
          </motion.li>
          
          <motion.li
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <button
              onClick={() => {
                logout();
                onClose?.();
              }}
              className="flex items-center gap-3 px-4 py-2 rounded-md text-red-600 hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300 w-full text-left"
            >
              <LogOutIcon className="h-5 w-5" />
              {(!isCollapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  Cerrar sesión
                </motion.span>
              )}
            </button>
          </motion.li>
        </ul>
      </nav>

      {(!isCollapsed || isMobile) && (
        <motion.div 
          className="text-center text-xs text-[#b4b4b4] p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          © Distribuidora del Centro. Todos los derechos reservados.
        </motion.div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <AnimatePresence>
        {isMobile && (
          <>
            <motion.div
              key="mobile-sidebar"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={mobileVariants}
              className="fixed inset-y-0 left-0 z-50 w-64 shadow-xl bg-white"
            >
              {sidebarContent}
            </motion.div>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={onClose}
              transition={{ duration: 0.2 }}
            />
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <motion.div
      animate={isCollapsed ? "collapsed" : "expanded"}
      variants={desktopVariants}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="relative h-screen bg-white border-r"
    >
      {sidebarContent}
    </motion.div>
  );
};

export default Sidebar;