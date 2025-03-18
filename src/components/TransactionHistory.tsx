
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownIcon, ArrowUpIcon, SearchIcon, ArrowRightIcon, BanknoteIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense' | 'credit' | 'payment';
  category: string;
  balanceAfter: number;
}

interface TransactionHistoryProps {
  transactions: Transaction[];
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ transactions }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  
  const filteredTransactions = transactions.filter(transaction => 
    transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full max-w-md mx-auto mt-8"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-medium">Movimientos recientes</h2>
        <div className="relative">
          <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar..."
            className="pl-9 h-9 w-[180px] bg-secondary/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1 custom-scrollbar">
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((transaction, index) => (
            <TransactionItem 
              key={transaction.id} 
              transaction={transaction}
              index={index} 
            />
          ))
        ) : (
          <p className="text-center py-8 text-muted-foreground">
            No se encontraron movimientos.
          </p>
        )}
      </div>
    </motion.div>
  );
};

const TransactionItem: React.FC<{ transaction: Transaction; index: number }> = ({ transaction, index }) => {
  const formattedAmount = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    signDisplay: 'never',
  }).format(Math.abs(transaction.amount));

  const formattedBalanceAfter = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(transaction.balanceAfter);

  // Función para determinar los detalles del tipo de transacción
  const getTransactionTypeDetails = () => {
    switch(transaction.type) {
      case 'income':
        return { 
          icon: <ArrowDownIcon className="h-5 w-5" />, 
          bgColor: "bg-green-100", 
          textColor: "text-green-600",
          prefix: "+"
        };
      case 'expense':
        return { 
          icon: <ArrowUpIcon className="h-5 w-5" />, 
          bgColor: "bg-red-100", 
          textColor: "text-red-600",
          prefix: "-"
        };
      case 'credit':
        return { 
          icon: <BanknoteIcon className="h-5 w-5" />, 
          bgColor: "bg-blue-100", 
          textColor: "text-blue-600",
          prefix: "+"
        };
      case 'payment':
        return { 
          icon: <ArrowRightIcon className="h-5 w-5" />, 
          bgColor: "bg-amber-100", 
          textColor: "text-amber-600",
          prefix: "-"
        };
      default:
        return { 
          icon: <ArrowDownIcon className="h-5 w-5" />, 
          bgColor: "bg-gray-100", 
          textColor: "text-gray-600",
          prefix: ""
        };
    }
  };

  const { icon, bgColor, textColor, prefix } = getTransactionTypeDetails();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
      className="bg-card rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-4">
          <div className={cn(
            "h-10 w-10 rounded-full flex items-center justify-center",
            bgColor,
            textColor
          )}>
            {icon}
          </div>
          <div>
            <h4 className="font-medium text-sm">{transaction.description}</h4>
            <div className="flex items-center space-x-2">
              <p className="text-xs text-muted-foreground">{transaction.date}</p>
              <span className="w-1 h-1 bg-muted-foreground rounded-full"></span>
              <Badge variant="outline" className="text-xs capitalize px-2 py-0 h-5">{transaction.category}</Badge>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className={cn(
            "font-semibold",
            textColor
          )}>
            {prefix}{formattedAmount}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Saldo: {formattedBalanceAfter}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default TransactionHistory;
