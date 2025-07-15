import React, { ReactNode } from 'react';
import Footer from './Footer';

interface ThemeBackgroundProps {
  children: ReactNode;
  className?: string;
  showFooter?: boolean;
}

const ThemeBackground: React.FC<ThemeBackgroundProps> = ({ children, className = '', showFooter = true }) => {
  return (
    <div className={`flex min-h-full relative bg-white ${className}`}>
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

      {showFooter && (<Footer />)}
    </div>
  );
};

export default ThemeBackground;