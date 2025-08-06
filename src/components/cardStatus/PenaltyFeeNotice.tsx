import React from 'react';
import { motion } from 'framer-motion';
import { DollarSign } from 'lucide-react';

interface PenaltyFeeNoticeProps {
  penaltyFee: number;
}

export const PenaltyFeeNotice: React.FC<PenaltyFeeNoticeProps> = React.memo(({
  penaltyFee
}) => {
  if (penaltyFee <= 0) {
    return null;
  }

  const formattedPenaltyFee = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD'
  }).format(penaltyFee);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-orange-100 text-orange-800 p-3 rounded-lg flex items-center gap-2 mt-4 w-full md:w-1/3 mx-1 md:mx-auto"
    >
      <DollarSign className="h-5 w-5" />
      <p className="text-sm">
        Se ha aplicado una multa por mora de: <span className="font-semibold">{formattedPenaltyFee}</span>
      </p>
    </motion.div>
  );
});