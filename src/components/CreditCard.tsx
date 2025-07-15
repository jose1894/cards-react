import React from 'react';
import { motion } from 'framer-motion';
import CardSVG from './assets/card-bg.svg';

interface CreditCardProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  balance: number;
  creditLimit: number;
  availableCredit: number;
  pendingDebt: number;
}

const CreditCard: React.FC<CreditCardProps> = ({
  cardNumber,
  cardHolder,
  expiryDate,
  balance,
  creditLimit,
  availableCredit,
  pendingDebt
}) => {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(value);

  const formattedBalance = formatCurrency(balance);
  const formattedCreditLimit = formatCurrency(creditLimit);
  const formattedAvailableCredit = formatCurrency(availableCredit);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full mt-4 px-1 max-w-sm mx-auto relative rounded-full"
    >
      {/* SVG como fondo */}
      <div className="mx-2 absolute inset-0 z-0">
        <img src={CardSVG} alt="Fondo Tarjeta" className=" rounded-sm object-fit" />
      </div>

      {/* Contenido sobre el SVG */}
      <div className="relative z-10 p-6 text-white">
        <h2 className="text-xl mt-2 font-bold text-right">{formattedBalance}</h2>
        {/* <p className="text-sm opacity-90">Límite: {formattedCreditLimit}</p> */}
        {/* <p className="text-sm opacity-90">Disponible: {formattedAvailableCredit}</p> */}

        <div className="mt-16">
          {/* <p className="text-xs uppercase tracking-wider opacity-70">Número de tarjeta</p> */}
          <h3 className="font-mono text-lg tracking-wider">{cardNumber}</h3>
        </div>

        <div className="mt-2">
          {/* <p className="text-xs uppercase tracking-wider opacity-70">Titular</p> */}
          <h3 className="font-medium">{cardHolder}</h3>
        </div>

        {/* <div className="mt-2">
          <p className="text-xs uppercase tracking-wider opacity-70">Expira</p>
          <h3 className="font-medium">{expiryDate}</h3>
        </div> */}
      </div>
    </motion.div>
  );
};

export default CreditCard;