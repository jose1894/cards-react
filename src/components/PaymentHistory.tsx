import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SearchIcon, BanknoteIcon, CheckCircle, XCircle, Clock, Verified } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { type PaymentRecord } from '@/types/PaymentRecord';

interface PaymentHistoryProps {
  payments: PaymentRecord[];
}

// Mejora también el StatusBadge para que sea más compacto
const StatusBadge = ({ status }: { status: PaymentRecord['status'] }) => {
  const variants = {
    pending: 'bg-yellow-100 text-yellow-800',
    verified: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs ${variants[status]}`}>
      {status === 'pending' && 'Pendiente'}
      {status === 'verified' && 'Verificado'}
      {status === 'rejected' && 'Rechazado'}
    </span>
  );
};

const PaymentItem: React.FC<{ payment: PaymentRecord; index: number }> = ({ payment, index }) => {
  console.log('PaymentItem:', payment); // Para depuración
  const amountNum = Number(payment.amount ?? 0);
  const exchangeRateNum = Number(payment.exchange_rate ?? 1);

  const formattedAmountUsd = new Intl.NumberFormat('es-VE', {
    style: 'currency',
    currency: 'USD',
    signDisplay: 'never',
  }).format(payment.amount);
  // use numeric amount
  const formattedAmountUsdSafe = new Intl.NumberFormat('es-VE', {
    style: 'currency',
    currency: 'USD',
    signDisplay: 'never',
  }).format(amountNum);

  const formattedAmountBs = new Intl.NumberFormat('es-VE', {
    style: 'currency',
    currency: 'VES',
    signDisplay: 'never',
  }).format(amountNum * exchangeRateNum || 1);

  const formattedExchangeRate = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(exchangeRateNum);

  const formattedDate = new Date(payment.created_at).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
      className="bg-card rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 mt-1 bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-200">
          <BanknoteIcon className="h-5 w-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <h4 className="font-medium text-sm line-clamp-2 break-words">
              {payment.description || 'Pago de deuda'}
            </h4>
            <div className="flex-shrink-0">
              <StatusBadge status={payment.status} />
            </div>
          </div>
          
          <p className="text-xs text-muted-foreground mt-1 font-mono break-all">
            Ref: {payment.bank_reference}
          </p>

          {payment.rejection_reason && payment.status === 'rejected' && (
            <>
              <b className='text-sm text-muted-foreground'>Motivo:</b>
              <p className="text-xs text-muted-foreground mt-1 font-mono break-all">
                {payment.rejection_reason}
              </p>
            </>
          )}
          
          <div className="flex items-center flex-wrap gap-x-2 mt-1">
            <p className="text-xs text-muted-foreground">
              {formattedDate}
            </p>
            <Badge 
              variant="secondary" 
              className="text-xs capitalize px-2 py-0 h-5 mt-1"
            >
              {payment.payment_method}
            </Badge>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <p className="font-semibold text-primary">
            ${formattedAmountUsdSafe}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {formattedAmountBs}
          </p>
          {exchangeRateNum > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Tasa: {formattedExchangeRate} Bs/$
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const PaymentHistory: React.FC<PaymentHistoryProps> = ({ payments }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPayments = payments.filter(payment =>
    (payment.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.bank_reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.status.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full mx-auto"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-medium">Historial de Pagos</h2>
        <div className="relative">
          <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por descripción, referencia..."
            className="pl-9 h-9 w-[180px] sm:w-[250px] bg-secondary/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-3 max-h-full overflow-y-auto pr-1">
        {filteredPayments.length > 0 ? (
          filteredPayments.map((payment, index) => (
            <PaymentItem 
              key={payment.id} 
              payment={payment}
              index={index} 
            />
          ))
        ) : (
          <div className="text-center py-10 text-muted-foreground">
            <BanknoteIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
            <p>No se encontraron registros de pagos.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default PaymentHistory;