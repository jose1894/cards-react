
import React from 'react';
import { motion } from 'framer-motion';
import { CreditCardIcon, WifiIcon, CreditCard as CreditCardLucide } from 'lucide-react';

interface CreditCardProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  balance: number;
  creditLimit: number;
  availableCredit: number;
}

const CreditCard: React.FC<CreditCardProps> = ({
  cardNumber,
  cardHolder,
  expiryDate,
  balance,
  creditLimit,
  availableCredit
}) => {
  // Format balance with currency
  const formattedBalance = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(balance);

  // Format credit limit with currency
  const formattedCreditLimit = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(creditLimit);
  
  // Format available credit with currency
  const formattedAvailableCredit = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(availableCredit);

  // Calculate credit usage percentage
  const creditUsagePercentage = ((creditLimit - availableCredit) / creditLimit) * 100;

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
              <CreditCardLucide className="h-4 w-4 text-white/80" />
              <span className="text-xs font-medium tracking-wide opacity-80">línea de crédito</span>
            </div>
          </div>

          {/* Credit limit and available credit */}
          <div className="mt-4">
            <div className="flex justify-between text-xs uppercase tracking-wider opacity-80 mb-1">
              <span>Crédito disponible</span>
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

          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider opacity-70">Línea de crédito</p>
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
