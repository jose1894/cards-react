// Sidebar.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOutIcon, UserIcon, CreditCardIcon, HomeIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface SidebarProps {
  isCollapsed: boolean; // Estado que indica si el sidebar está colapsado
}

const Sidebar = ({ isCollapsed }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(false); // Estado que indica si el sidebar está
  const { logout } = useAuth(); // Acceso a la función de logout
  
  return (
    <div
      className={`min-h-screen bg-[#7a0404] text-white transition-all duration-300 flex flex-col w-20 md:w64 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header del Sidebar */}
      <div className="flex items-center justify-center my-8">
        <div className="text-center">
          <img
            src="http://localhost:8000/vendor/adminlte/dist/img/DC-logo.png"
            alt="Logo de la empresa"
            className="w-12 h-12 mx-auto rounded-full border-2 border-white"
          />
          {!isCollapsed && (
            <h2 className="text-lg font-bold mt-2">Dist. del <b>CENTRO</b></h2>
          )}
        </div>
      </div>

      {/* Contenedor Scrollable del Menú */}
      <nav className="flex-1 overflow-y-auto px-2">
        <ul className="space-y-2">
          <li>
            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-[#b4b4b4] hover:text-[#7a0404] transition-colors duration-300"
            >
              <HomeIcon className="h-5 w-5" />
              {!isCollapsed && 'Inicio'}
            </Link>
          </li>
          <li>
            <Link
              to="/profile"
              className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-[#b4b4b4] hover:text-[#7a0404] transition-colors duration-300"
            >
              <UserIcon className="h-5 w-5" />
              {!isCollapsed && 'Perfil'}
            </Link>
          </li>
          <li>
            <Link
              to="/card"
              className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-[#b4b4b4] hover:text-[#7a0404] transition-colors duration-300"
            >
              <CreditCardIcon className="h-5 w-5" />
              {!isCollapsed && 'Tarjeta'}
            </Link>
          </li>
          <li>
            <button
              onClick={() => logout()}
              className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-[#b4b4b4] hover:text-[#7a0404] transition-colors duration-300 w-full text-left"
            >
              <LogOutIcon className="h-5 w-5" />
              {!isCollapsed && 'Cerrar sesión'}
            </button>
          </li>
        </ul>
      </nav>

      {/* Footer del Sidebar (opcional) */}
      <div
        className={`text-center text-xs text-[#b4b4b4] transition-all duration-300 ${
          isCollapsed ? 'hidden' : 'block'
        }`}
      >
        © 2023 Nombre Empresa
      </div>
    </div>
  );
};

export default Sidebar;