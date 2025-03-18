
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownIcon, ArrowUpIcon, SearchIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
      className="bg-card rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={cn(
            "h-10 w-10 rounded-full flex items-center justify-center",
            transaction.type === 'income' 
              ? "bg-green-100 text-green-600" 
              : "bg-red-100 text-red-600"
          )}>
            {transaction.type === 'income' ? (
              <ArrowDownIcon className="h-5 w-5" />
            ) : (
              <ArrowUpIcon className="h-5 w-5" />
            )}
          </div>
          <div>
            <h4 className="font-medium text-sm">{transaction.description}</h4>
            <div className="flex items-center space-x-2">
              <p className="text-xs text-muted-foreground">{transaction.date}</p>
              <span className="w-1 h-1 bg-muted-foreground rounded-full"></span>
              <p className="text-xs text-muted-foreground capitalize">{transaction.category}</p>
            </div>
          </div>
        </div>
        <p className={cn(
          "font-semibold",
          transaction.type === 'income' ? "text-green-600" : "text-red-600"
        )}>
          {transaction.type === 'income' ? '+' : '-'}{formattedAmount}
        </p>
      </div>
    </motion.div>
  );
};

export default TransactionHistory;
