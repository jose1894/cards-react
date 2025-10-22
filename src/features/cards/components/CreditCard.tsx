import React from 'react';
import { motion } from 'framer-motion';
import CardSVG from '@/components/assets/card-bg.svg';
import '@/features/cards/components/CreditCard.css';

interface CreditCardProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  balance: number;
  creditLimit: number;
  availableCredit: number;
  pendingDebt: number;
  status: string;
  card_blocked: boolean;
  pending_fees?: { amount: number; due_date: string }[];
}

const CreditCard: React.FC<CreditCardProps> = ({
  cardNumber,
  cardHolder,
  expiryDate,
  balance,
  creditLimit,
  availableCredit,
  pendingDebt,
  status,
  card_blocked,
  pending_fees
}) => {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(value);

  const formattedBalance = formatCurrency(balance);
  const formattedCreditLimit = formatCurrency(creditLimit);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full mt-4 px-1 max-w-sm mx-auto relative rounded-lg overflow-hidden"
    >
      
      {card_blocked && <div className="ribbon ribbon-blocked">BLOQUEADA</div>}
      {status === 'inactive' && !card_blocked 
       ? 
        <>
          <div className="ribbon ribbon-inactive">Inactiva</div>
        </>
      : (card_blocked && <div className="ribbon ribbon-blocked">BLOQUEADA</div>)}
      {/* SVG como fondo */}
      <div className="mx-2 absolute inset-0 z-0">
        <img src={CardSVG} alt="Fondo Tarjeta" className="rounded-sm object-fit" />
      </div>

      {/* Contenido sobre el SVG */}
      <div className="relative z-10 p-6 text-white">
        <h2 className="text-xl mt-2 font-bold text-right">{formattedBalance}</h2>
        
        <div className="mt-16">
          <h3 className="font-mono text-lg tracking-wider">{cardNumber}</h3>
        </div>

        <div className="mt-2">
          <h3 className="font-medium">{cardHolder}</h3>
        </div>

        {/* Sección de multas */}
        {pending_fees?.length > 0 && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2">Multas Pendientes</h3>
            <ul className="space-y-2">
              {pending_fees.map((fee) => (
                <li key={fee.due_date} className="flex justify-between items-center p-2 bg-red-100 rounded-lg">
                  <div>
                    <p className="font-semibold text-red-800">Multa por mora</p>
                    <p className="text-sm text-gray-600">Monto: ${fee.amount.toFixed(2)}</p>
                    <p className="text-sm text-gray-600">Vencimiento: {new Date(fee.due_date).toLocaleDateString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CreditCard;
