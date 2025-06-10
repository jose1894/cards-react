// Sidebar.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOutIcon, UserIcon, CreditCardIcon, HomeIcon, LayoutDashboardIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { HOST_URL } from '@/config/config'; // Importar la URL base de la API


interface SidebarProps {
  isCollapsed: boolean; // Estado que indica si el sidebar está colapsado
}

const Sidebar = ({ isCollapsed }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(false); // Estado que indica si el sidebar está
  const { logout } = useAuth(); // Acceso a la función de logout
  const logoUrl = `${HOST_URL}/vendor/adminlte/dist/img/DC-logo.jpeg`;
  return (
    <div
      className={`min-h-screen bg-white transition-all duration-300 flex flex-col ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header del Sidebar */}
      <div className="flex items-center justify-center my-8">
        <div className="text-center">
          <img
            src={logoUrl}
            alt="Logo de la empresa"
            className="w-16 h-16 mx-auto border-2 border-white"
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
              className="flex items-center gap-3 px-4 py-2 rounded-md text-[#7a0404] hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
            >
              <HomeIcon className="h-5 w-5" />
              {!isCollapsed && 'Inicio'}
            </Link>
          </li>
          <li>
            <Link
              to="/dashboard"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-[#7a0404] hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
            >
              <LayoutDashboardIcon className="h-5 w-5" />
              {!isCollapsed && 'Dashboard'}
            </Link>
          </li>
          <li>
            <Link
              to="/profile"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-[#7a0404] hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
            >
              <UserIcon className="h-5 w-5" />
              {!isCollapsed && 'Perfil'}
            </Link>
          </li>
          {/* <li>
            <Link
              to="/card"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-[#7a0404] hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300"
            >
              <CreditCardIcon className="h-5 w-5" />
              {!isCollapsed && 'Tarjeta'}
            </Link>
          </li> */}
          <li>
            <button
              onClick={() => logout()}
              className="flex items-center gap-3 px-4 py-2 rounded-md text-[#7a0404] hover:bg-[#b4b4b4] hover:text-white transition-colors duration-300 w-full text-left"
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
        © Distribuidora del Centro. Todos los derechos reservados.
      </div>
    </div>
  );
};

export default Sidebar;