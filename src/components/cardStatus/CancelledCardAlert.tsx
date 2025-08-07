import React from 'react';
import { motion } from 'framer-motion';
import { XCircle } from 'lucide-react';

export const CancelledCardAlert: React.FC = React.memo(() => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-gray-200 text-gray-800 p-3 rounded-lg flex items-center gap-2 mt-4 w-full md:w-1/3 mx-1 md:mx-auto"
    >
      <XCircle className="h-5 w-5" />
      <div>
        <p className="font-semibold">Tarjeta Cancelada</p>
        <p className="text-sm">
          Esta tarjeta ha sido cancelada y no puede ser utilizada.
        </p>
      </div>
    </motion.div>
  );
});
