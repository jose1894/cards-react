import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

export const CreditLimitReducedAlert: React.FC = React.memo(() => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-red-100 text-red-800 p-3 rounded-lg flex items-center gap-2 mt-4 w-full md:w-1/3 mx-1 md:mx-auto"
    >
      <AlertTriangle className="h-5 w-5" />
      <p className="text-sm">
        Tu límite de crédito ha sido reducido en un 50% debido a la mora.
      </p>
    </motion.div>
  );
});
