import React from 'react';
import { motion } from 'framer-motion';
import { DollarSign } from 'lucide-react';

interface PenaltyFeeNoticeProps {
  amount: number;
  dueDate: string;
  onPay?: () => void; // Optional onPay function
}

export const PenaltyFeeNotice: React.FC<PenaltyFeeNoticeProps> = React.memo(({
  amount,
  dueDate,
  onPay
}) => {
  const formattedAmount = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-orange-100 text-orange-800 p-3 rounded-lg flex items-center gap-2 mt-4 w-full md:w-1/3 mx-1 md:mx-auto"
    >
      <DollarSign className="h-5 w-5" />
      <p className="text-sm">
        Multa pendiente: <span className="font-semibold">{formattedAmount}</span> (Vence: {new Date(dueDate).toLocaleDateString()})
        {onPay && <button onClick={onPay} className="ml-2 text-blue-600 underline">Pagar</button>}
      </p>
    </motion.div>
  );
});