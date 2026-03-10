import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="z-10 w-full flex-grow-1 py-4 bg-transparent mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-gray-600 dark:text-gray-300 text-sm">
          &copy; {currentYear} Distribuidora del Centro C.A. - Todos los derechos reservados - RIF J-50403298-0
        </p>
      </div>
    </footer>
  );
};

export default Footer;