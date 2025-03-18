
import React from 'react';
import { motion } from 'framer-motion';
import CreditCard from '@/components/CreditCard';
import TransactionHistory from '@/components/TransactionHistory';
import { cardData, transactionData } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowDownIcon, ArrowUpIcon, BarChart3Icon, CalendarIcon, InfoIcon } from 'lucide-react';

const Index = () => {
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
            <h1 className="text-2xl font-semibold">Mi Tarjeta</h1>
            <button 
              className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
              aria-label="Información"
            >
              <InfoIcon className="h-4 w-4 text-foreground" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">Gestiona tu tarjeta y movimientos</p>
        </div>
      </motion.header>

      {/* Main content */}
      <div className="px-6 pb-20">
        <div className="max-w-md mx-auto">
          <CreditCard 
            cardNumber={cardData.cardNumber}
            cardHolder={cardData.cardHolder}
            expiryDate={cardData.expiryDate}
            balance={cardData.balance}
          />
          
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
                <TransactionHistory transactions={transactionData} />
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
    </div>
  );
};

export default Index;
