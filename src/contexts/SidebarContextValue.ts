import React from 'react'

export interface SidebarContextType {
  isSidebarCollapsed: boolean
  toggleSidebar: () => void
  isMobileSidebarOpen: boolean
  toggleMobileSidebar: () => void
}

export const SidebarContext = React.createContext<SidebarContextType | null>(null)

export default SidebarContext
