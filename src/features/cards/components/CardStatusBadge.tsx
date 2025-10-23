import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CircleDot } from 'lucide-react';

interface CardStatusBadgeProps {
  status: 'current' | 'late_level_1' | 'late_level_2' | 'cancelled' | 'blocked';
}

export const CardStatusBadge: React.FC<CardStatusBadgeProps> = React.memo(({ status }) => {
  let badgeClass = '';
  let icon: React.ReactNode = null;
  let text = '';

  switch (status) {
    case 'current':
      badgeClass = 'bg-green-500 text-white';
      icon = <CircleDot className="h-4 w-4" />;
      text = 'Al día';
      break;
    case 'late_level_1':
      badgeClass = 'bg-yellow-500 text-white';
      icon = <AlertTriangle className="h-4 w-4" />;
      text = 'Mora Nivel 1';
      break;
    case 'late_level_2':
      badgeClass = 'bg-red-600 text-white';
      icon = <CircleDot className="h-4 w-4" />;
      text = 'Mora Nivel 2';
      break;
    case 'cancelled':
      badgeClass = 'bg-gray-500 text-white';
      icon = <AlertTriangle className="h-4 w-4" />;
      text = 'Cancelada';
      break;
    case 'blocked':
      badgeClass = 'bg-red-700 text-white';
      icon = <AlertTriangle className="h-4 w-4" />;
      text = 'Bloqueada';
      break;
    default:
      return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-center gap-1 px-3 py-1 rounded-lg shadow-lg text-sm font-semibold w-full md:w-1/3 mx-1 my-2 md:mx-auto ${badgeClass}`}
    >
      {icon}
      <span className="text-2xl font-semibold">{text}</span>
    </motion.div>
  );
});

export default CardStatusBadge;
