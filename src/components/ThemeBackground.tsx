import React, { ReactNode } from 'react';

interface ThemeBackgroundProps {
  children: ReactNode;
  className?: string;
}

const ThemeBackground: React.FC<ThemeBackgroundProps> = ({ children, className = '' }) => {
  return (
    <div className={`h-max relative overflow-hidden bg-[#6a0000] ${className}`}>
      {/* Elementos de fondo circulares */}
      <div className="arc-container">
        <div className="arc arc-1"><div className="glow"></div></div>
        <div className="arc arc-2"><div className="glow"></div></div>
        <div className="arc arc-3"><div className="glow"></div></div>
      </div>
      
      {/* Contenido de la aplicación */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default ThemeBackground;