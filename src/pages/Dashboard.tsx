
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import CreditCard from '@/components/CreditCard';
import TransactionHistory from '@/components/TransactionHistory';
import { cardData, transactionData } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowDownIcon, ArrowUpIcon, BarChart3Icon, CalendarIcon, InfoIcon, PlusCircleIcon, BanknoteIcon, LogOutIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CreditExtensionDialog from '@/components/CreditExtensionDialog';
import PayDebtDialog from '@/components/PayDebtDialog';
import { Transaction } from '@/components/TransactionHistory';
import { useAuth } from '@/contexts/AuthContext';

const Dashboard = () => {
  const [creditCardData, setCreditCardData] = useState(cardData);
  const [transactions, setTransactions] = useState(transactionData);
  const [showExtensionDialog, setShowExtensionDialog] = useState(false);
  const [showPayDebtDialog, setShowPayDebtDialog] = useState(false);
  const { user, logout } = useAuth();

  // Manejar la solicitud de extensión de crédito
  const handleRequestExtension = (amount: number) => {
    // Crear nueva transacción
    const newTransaction: Transaction = {
      id: `t${transactions.length + 1}`,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
      description: 'Extensión de crédito',
      amount: amount,
      type: 'credit',
      category: 'extensión',
      balanceAfter: creditCardData.balance + amount
    };

    // Actualizar el estado
    setCreditCardData({
      ...creditCardData,
      balance: creditCardData.balance + amount,
      availableCredit: creditCardData.availableCredit + amount
    });
    
    // Añadir la nueva transacción al historial
    setTransactions([newTransaction, ...transactions]);
  };

  // Manejar el pago de deuda
  const handlePayDebt = (amount: number) => {
    // Crear nueva transacción
    const newTransaction: Transaction = {
      id: `t${transactions.length + 1}`,
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
      description: 'Pago de deuda',
      amount: amount,
      type: 'payment',
      category: 'deuda',
      balanceAfter: creditCardData.balance
    };

    // Actualizar el estado
    setCreditCardData({
      ...creditCardData,
      pendingDebt: Math.max(0, creditCardData.pendingDebt - amount)
    });
    
    // Añadir la nueva transacción al historial
    setTransactions([newTransaction, ...transactions]);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="py-8 px-6"
      >
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h1 className="text-2xl font-semibold">Mi Tarjeta</h1>
              {user && (
                <p className="text-sm text-muted-foreground">Hola, {user.name}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button 
                className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
                aria-label="Información"
              >
                <InfoIcon className="h-4 w-4 text-foreground" />
              </button>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={logout}
                className="w-8 h-8 rounded-full"
                aria-label="Cerrar sesión"
              >
                <LogOutIcon className="h-4 w-4 text-foreground" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Gestiona tu tarjeta y movimientos</p>
        </div>
      </motion.header>

      {/* Main content */}
      <div className="px-6 pb-20">
        <div className="max-w-md mx-auto">
          <CreditCard 
            cardNumber={creditCardData.cardNumber}
            cardHolder={creditCardData.cardHolder}
            expiryDate={creditCardData.expiryDate}
            balance={creditCardData.balance}
            creditLimit={creditCardData.creditLimit}
            availableCredit={creditCardData.availableCredit}
          />
          
          {/* Action buttons */}
          <div className="flex justify-between gap-2 mt-6">
            <Button 
              onClick={() => setShowExtensionDialog(true)}
              className="flex-1 gap-2"
              variant="outline"
            >
              <PlusCircleIcon className="h-4 w-4" />
              Solicitar Extensión
            </Button>
            <Button 
              onClick={() => setShowPayDebtDialog(true)}
              className="flex-1 gap-2"
              variant="default"
              disabled={creditCardData.pendingDebt <= 0}
            >
              <BanknoteIcon className="h-4 w-4" />
              Pagar Deuda
            </Button>
          </div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-8"
          >
            <Tabs defaultValue="transactions" className="w-full">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="transactions">Movimientos</TabsTrigger>
                <TabsTrigger value="statistics">Estadísticas</TabsTrigger>
                <TabsTrigger value="calendar">Calendario</TabsTrigger>
              </TabsList>
              <TabsContent value="transactions" className="mt-4">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex space-x-4">
                    <div className="flex items-center text-sm text-green-600 space-x-1">
                      <ArrowDownIcon className="h-4 w-4" />
                      <span>Ingresos</span>
                    </div>
                    <div className="flex items-center text-sm text-red-600 space-x-1">
                      <ArrowUpIcon className="h-4 w-4" />
                      <span>Gastos</span>
                    </div>
                  </div>
                </div>
                <TransactionHistory transactions={transactions} />
              </TabsContent>
              <TabsContent value="statistics" className="flex items-center justify-center h-64 text-muted-foreground">
                <div className="text-center">
                  <BarChart3Icon className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                  <p>Estadísticas no disponibles en esta versión</p>
                </div>
              </TabsContent>
              <TabsContent value="calendar" className="flex items-center justify-center h-64 text-muted-foreground">
                <div className="text-center">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                  <p>Calendario no disponible en esta versión</p>
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>
      
      {/* Dialogs */}
      <CreditExtensionDialog 
        open={showExtensionDialog} 
        onOpenChange={setShowExtensionDialog}
        creditLimit={creditCardData.creditLimit}
        availableCredit={creditCardData.availableCredit}
        onRequestExtension={handleRequestExtension}
      />
      
      <PayDebtDialog 
        open={showPayDebtDialog} 
        onOpenChange={setShowPayDebtDialog}
        pendingDebt={creditCardData.pendingDebt}
        onPayDebt={handlePayDebt}
      />
    </div>
  );
};

export default Dashboard;
