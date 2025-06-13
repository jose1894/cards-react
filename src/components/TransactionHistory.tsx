  import React from 'react';
  import { motion } from 'framer-motion';
  import { ArrowDownIcon, ArrowUpIcon, SearchIcon, ArrowRightIcon, BanknoteIcon } from 'lucide-react';
  import { Input } from '@/components/ui/input';
  import { cn } from '@/lib/utils';
  import { Badge } from '@/components/ui/badge';

  interface Transaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    type: 'income' | 'expense' | 'credit' | 'payment';
    category: string;
    balanceAfter: number;
    status: 'pending' | 'verified' | 'rejected';
  }

  interface TransactionHistoryProps {
    transactions: Transaction[];
    creditLimit: number;
  }

// Mejora también el StatusBadge para que sea más compacto
const StatusBadge = ({ status }: { status: Transaction['status'] }) => {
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

  const TransactionHistory: React.FC<TransactionHistoryProps> = ({ 
    transactions, 
    creditLimit 
  }) => {
    const [searchTerm, setSearchTerm] = React.useState('');
    
    // Función para calcular balances históricos correctos
    const calculateHistoricalBalances = () => {

  // 1. Ordenar transacciones por fecha (más reciente primero)
      const sortedTransactions = [...transactions].sort((a, b) => 
        // parseDateString(b.transaction_date).getTime() - parseDateString(a.transaction_date).getTime()
        new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime()
      );

      

      // 2. Calcular balances acumulados desde el inicio
      let runningBalance = parseFloat(creditLimit);
      const transactionsWithBalance = [];

      // Procesar desde la más antigua a la más reciente
      for (let i = sortedTransactions.length - 1; i >= 0; i--) {
        const transaction = sortedTransactions[i];

        if (transaction.status === 'verified') {
          // if (transaction.type === 'income') {
          //   runningBalance += transaction.amount;
          // } else {
            runningBalance += transaction.amount;
          // }
        }

        transactionsWithBalance.push({
          ...transaction,
          balanceAfter: runningBalance
        });
      }

      return transactionsWithBalance.reverse(); // Devolver en orden cronológico inverso
      // return transactionsWithBalance; // Devolver en orden cronológico inverso
    };

    const transactionsWithBalance = calculateHistoricalBalances();
    
    const filteredTransactions = transactionsWithBalance.filter(transaction => 
      transaction.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full mx-auto mt-8"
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

        <div className="space-y-3 max-h-full overflow-y-auto pr-1">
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

const TransactionItem: React.FC<{ transaction: Transaction & { balanceAfter: number }; index: number }> = ({ 
    transaction, 
    index 
  }) => {
    const formattedAmount = new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      signDisplay: 'never',
    }).format(Math.abs(transaction.amount));

    const formattedBalanceAfter = new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
    }).format(transaction.balanceAfter);

    // const formattedDate = transaction.transaction_date;
    const formattedDate = new Date(transaction.transaction_date).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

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
            textColor: transaction.status === 'rejected' ? 'text-red-400' : "text-red-600",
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
      <div className="flex items-start justify-between gap-4">
        {/* Icono y columna izquierda */}
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
          bgColor,
          textColor
        )}>
          {icon}
        </div>

        {/* Contenido central - Descripción y metadatos */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <h4 className="font-medium text-sm line-clamp-2 break-words">
              {transaction.description}
            </h4>
            <div className="flex-shrink-0">
              <StatusBadge status={transaction.status} />
            </div>
          </div>
          
          {/* ID de la transacción */}
          <p className="text-xs text-muted-foreground mt-1 font-mono break-all">
            ID: {transaction.id}
          </p>
          
          {/* Fecha y categoría */}
          <div className="flex items-center flex-wrap gap-x-2 mt-1">
            <p className="text-xs text-muted-foreground">
              {formattedDate}
            </p>
            <Badge 
              variant="outline" 
              className="text-xs capitalize px-2 py-0 h-5 mt-1"
            >
              {transaction.category}
            </Badge>
          </div>
        </div>

        {/* Columna derecha - Monto y saldo */}
        <div className="text-right flex-shrink-0">
          <p className={cn(
            "font-semibold",
            textColor,
            transaction.status === 'rejected' && 'line-through opacity-75'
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