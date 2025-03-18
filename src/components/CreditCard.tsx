
import React from 'react';
import { motion } from 'framer-motion';
import { CreditCardIcon, WifiIcon } from 'lucide-react';

interface CreditCardProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  balance: number;
}

const CreditCard: React.FC<CreditCardProps> = ({
  cardNumber,
  cardHolder,
  expiryDate,
  balance
}) => {
  // Format card number to have spaces every 4 characters
  const formattedCardNumber = cardNumber
    .replace(/\s/g, '')
    .match(/.{1,4}/g)
    ?.join(' ') || cardNumber;

  // Format balance with currency
  const formattedBalance = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(balance);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-sm mx-auto"
    >
      <div className="credit-card w-full aspect-[1.586/1] rounded-2xl bg-card-gradient shadow-lg overflow-hidden p-6 text-white relative">
        {/* Glass effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/10 to-black/30 backdrop-blur-card"></div>

        {/* Card content */}
        <div className="relative z-10 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider opacity-80">Balance actual</p>
              <h2 className="text-2xl font-bold">{formattedBalance}</h2>
            </div>
            <div className="flex items-center space-x-1">
              <WifiIcon className="h-4 w-4 -rotate-90 text-white/80" />
              <span className="text-xs font-medium tracking-wide opacity-80">contactless</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider opacity-70">Número de tarjeta</p>
              <h3 className="font-mono text-lg tracking-wider">{formattedCardNumber}</h3>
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

        {/* Card background visual effects */}
        <div className="absolute top-5 right-5 opacity-50">
          <CreditCardIcon className="h-8 w-8" />
        </div>
        <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-xl"></div>
      </div>
    </motion.div>
  );
};

export default CreditCard;
