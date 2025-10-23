import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import '@/features/cards/components/cardStatus/blocked-card-pattern.css';

interface BlockedCardAlertProps {
  blockedSince: string;
  dueAmount: number;
}

export const BlockedCardAlert: React.FC<BlockedCardAlertProps> = React.memo(({
  blockedSince,
  dueAmount
}) => {
  const formattedBlockedSince = new Date(blockedSince).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-red-100 text-red-800 p-3 rounded-lg flex items-center gap-2 mt-4 blocked-pattern w-full md:w-1/3 mx-1 md:mx-auto"
    >
      <AlertCircle className="h-5 w-5" />
      <div>
        <p className="font-semibold">Tarjeta Bloqueada</p>
        <p className="text-sm">
          Su tarjeta fue bloqueada el {formattedBlockedSince} por una deuda de ${dueAmount.toFixed(2)}.
        </p>
        <p className="text-xs mt-1">
          Para desbloquearla, debe pagar las cuotas atrasadas.
        </p>
      </div>
    </motion.div>
  );
});
