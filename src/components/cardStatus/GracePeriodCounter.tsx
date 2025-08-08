import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

interface GracePeriodCounterProps {
  endDate: string;
}

export const GracePeriodCounter: React.FC<GracePeriodCounterProps> = React.memo(({
  endDate
}) => {
  const calculateTimeLeft = () => {
    const difference = +new Date(endDate) - +new Date();
    let timeLeft = 0;

    if (difference > 0) {
      timeLeft = Math.ceil(difference / (1000 * 60 * 60 * 24));
    }
    return timeLeft;
  };

  const [daysLeft, setDaysLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setDaysLeft(calculateTimeLeft());
    }, 1000 * 60 * 60); // Actualizar cada hora

    return () => clearTimeout(timer);
  });

  if (daysLeft <= 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-blue-100 text-blue-800 p-3 rounded-lg flex items-center gap-2 mt-4 w-full md:w-1/3 mx-1 md:mx-auto"
    >
      <Clock className="h-5 w-5" />
      <p className="text-sm">
        Período de gracia restante: <span className="font-semibold">{daysLeft} días</span>
      </p>
    </motion.div>
  );
});