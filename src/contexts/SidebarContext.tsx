// SidebarContext.tsx
import React, { createContext, useState, useContext } from 'react';

// Definir el tipo del contexto
interface SidebarContextType {
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

// Crear el contexto
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

// Proveedor del contexto
export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(true);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <SidebarContext.Provider value={{ isSidebarCollapsed, toggleSidebar }}>
      {children}
    </SidebarContext.Provider>
  );
};

// Hook personalizado para acceder al contexto
export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar debe usarse dentro de un SidebarProvider');
  }
  return context;
};