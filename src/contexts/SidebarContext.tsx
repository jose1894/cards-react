import React, { useState } from 'react';
import { SidebarContext } from './SidebarContextValue';

export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  return (
    <SidebarContext.Provider 
      value={{ 
        isSidebarCollapsed, 
        toggleSidebar, 
        isMobileSidebarOpen, 
        toggleMobileSidebar 
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

// useSidebar is provided from `src/contexts/useSidebar.ts`
// Backwards-compatible re-export so imports like `import { useSidebar } from '@/contexts/SidebarContext'` continue working.
