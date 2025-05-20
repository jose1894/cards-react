import React from 'react';
import { motion } from 'framer-motion';
import { CreditCardIcon } from 'lucide-react';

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

  const creditUsagePercentage = ((creditLimit - availableCredit) / creditLimit) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-sm mx-auto"
    >
      {/* Tarjeta principal */}
      <div className="relative w-full aspect-[1.586/1] rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-black to-red-100 p-6 text-white">
        
        {/* Fondo difuminado de glassmorphism */}
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>

        {/* Contenido superior */}
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider opacity-80">Balance actual</p>
              <h2 className="text-2xl font-bold">{formattedBalance}</h2>
            </div>
            <div className="flex items-center space-x-1">
              <CreditCardIcon className="h-4 w-4 text-white/80" />
              <span className="text-xs font-medium tracking-wide opacity-80">Crédito</span>
            </div>
          </div>

          {/* Barra de crédito */}
          <div className="mt-4">
            <div className="flex justify-between text-xs uppercase tracking-wider opacity-80 mb-1">
              <span>Disponible</span>
              <span>{formattedAvailableCredit}</span>
            </div>
            <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/90 rounded-full"
                style={{ width: `${100 - creditUsagePercentage}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span>Usado: {Math.round(creditUsagePercentage)}%</span>
              <span>Límite: {formattedCreditLimit}</span>
            </div>
          </div>

          {/* Número de tarjeta e información */}
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider opacity-70">Número de tarjeta</p>
              <h3 className="font-mono text-lg tracking-wider">{cardNumber}</h3>
            </div>

            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs uppercase tracking-wider opacity-70">Titular</p>
                <h3 className="font-medium">{cardHolder}</h3>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wider opacity-70">Expira</p>
                <h3 className="font-medium">{expiryDate}</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Icono decorativo */}
        <div className="absolute top-6 right-6 opacity-50">
          <CreditCardIcon className="h-8 w-8" />
        </div>

        {/* Efectos visuales */}
        <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-white/5 rounded-full blur-xl"></div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-xl"></div>
      </div>
    </motion.div>
  );
};

export default CreditCard;