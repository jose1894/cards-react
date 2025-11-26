import { motion } from 'framer-motion';
import { TransactionHistory, PaymentHistory } from '@/features/cards/components';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowDownIcon, 
  ArrowUpIcon,
  Loader2Icon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import CreditExtensionDialog from '@/components/CreditExtensionDialog';
import PayDebtDialog from '@/components/PayDebtDialog';
import Sidebar from '@/components/Sidebar';
import PageHeader from '@/components/PageHeader';
import ThemeBackground from '@/components/ThemeBackground';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMediaQuery } from '@/hooks/use-media-query';
// PaymentHistory imported above from feature barrel
import { useDashboard } from '@/hooks/useDashboard';
import { DashboardContent } from '@/components/DashboardContent';
import { useCardStatus } from '@/hooks/useCardStatus';

const Dashboard = () => {
  const {
    activeCard,
    cardsLoading,
    showExtensionDialog,
    setShowExtensionDialog,
    showPayDebtDialog,
    setShowPayDebtDialog,
    showPayConsumptionDialog,
    setShowPayConsumptionDialog,
    payConsumptionAmount,
    setPayConsumptionAmount,
    payConsumptionDescription,
    setPayConsumptionDescription,
    isProcessingPayment,
    availableBalance,
    pendingDebt,
    transactions,
    requests,
    isRequesting,
    scheduledPayments,
    paymentRecords,
    loadingPayments,
    selectedPayment,
    selectedScheduledPaymentsGroup,
    user,
    isSidebarCollapsed,
    isMobileSidebarOpen,
    toggleMobileSidebar,
    handleCardRequest,
    handlePayScheduledPayment,
    handleOpenPayGroup,
    handleRequestExtension,
    handlePayDebtSubmit,
    handlePayConsumption,
    handlePayDebtDialogChange,
  } = useDashboard();
  
  
  const isMobile = useMediaQuery('(max-width: 768px)');

  const cardData = activeCard ? {
    payment_status: activeCard.status,
    card_blocked: activeCard.card_blocked,
    due_amount: activeCard.due_amount || 0,
    grace_period_end: activeCard.grace_period_end || '',
    late_since: ''
  } : {
    payment_status: 'inactive',
    card_blocked: false,
    due_amount: 0,
    grace_period_end: '',
    late_since: ''
  };

  const { isBlocked, statusLevel, daysRemaining, formattedDueAmount, penalty_fee, late_since } = useCardStatus(cardData);
  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar para desktop */}
      {!isMobile && (
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          isMobile={false} 
        />
      )}

      {/* Sidebar para mobile (offcanvas) */}
      {isMobile && isMobileSidebarOpen && (
        <>
          <Sidebar 
            isCollapsed={false} 
            isMobile={true} 
            onClose={toggleMobileSidebar} 
          />
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={toggleMobileSidebar}
          />
        </>
      )}

      <ThemeBackground className="flex flex-col w-full">
        <div className="flex flex-col min-h-[93vh]">
          <PageHeader />

          <div className="w-full mx-auto max-h-[86vh] overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-between mt-2"
            >
              <h1 className="text-2xl font-semibold">Mi Tarjeta de Consumo</h1>
              {user && (
                <p className="text-sm text-gray-600">Hola, {user.full_name}</p>
              )}
              <p className="text-sm text-gray-600">Gestiona tu tarjeta de consumo y movimientos</p>
            </motion.div>

            <DashboardContent 
              cardsLoading={cardsLoading}
              activeCard={activeCard}
              scheduledPayments={scheduledPayments}
              paymentRecords={paymentRecords}
              user={user}
              availableBalance={availableBalance}
              pendingDebt={pendingDebt}
              requests={requests}
              isRequesting={isRequesting}
              isPaying={isProcessingPayment}
              handlePayScheduledPayment={handlePayScheduledPayment}
              handleOpenPayGroup={handleOpenPayGroup}
              setShowExtensionDialog={setShowExtensionDialog}
              setShowPayConsumptionDialog={setShowPayConsumptionDialog}
              setShowPayDebtDialog={setShowPayDebtDialog}
              handleCardRequest={handleCardRequest}
              isBlocked={isBlocked}
              statusLevel={statusLevel}
              daysRemaining={daysRemaining}
              formattedDueAmount={formattedDueAmount}
              penaltyFee={penalty_fee}
              lateSince={late_since}
            />
            
            {!cardsLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="mt-2 px-2"
              >
                <Tabs defaultValue="transactions" className="w-full min-h-full overflow-y-auto">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="transactions">Movimientos</TabsTrigger>
                    <TabsTrigger value="payments">Pagos</TabsTrigger>
                  </TabsList>
                  <TabsContent value="transactions" className="mt-4">
                    <div className="flex justify-between items-center mb-3">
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
                    
                    <TransactionHistory 
                      transactions={transactions} 
                      creditLimit={activeCard?.credit_limit || 0}
                      key={transactions.length}
                    />
                  </TabsContent>
                  <TabsContent value="payments" className="mt-4">
                    {loadingPayments ? (
                      <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
                        <Loader2Icon className="h-8 w-8 animate-spin text-blue-500" />
                        <p className="text-muted-foreground">Cargando historial de pagos...</p>
                      </div>
                    ) : (
                        <PaymentHistory payments={paymentRecords} />
                    )}
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </div>

          {/* Diálogos */}
          <CreditExtensionDialog 
            open={showExtensionDialog} 
            onOpenChange={setShowExtensionDialog}
            creditLimit={activeCard?.credit_limit || 0}
            availableCredit={availableBalance}
            onRequestExtension={handleRequestExtension}
          />
          <PayDebtDialog 
            open={showPayDebtDialog} 
            onOpenChange={handlePayDebtDialogChange}
            pendingDebt={selectedScheduledPaymentsGroup ? Math.abs(selectedScheduledPaymentsGroup.reduce((s, p) => s + Number(p.remaining_amount || 0), 0)) : (selectedPayment ? Math.abs(selectedPayment.remaining_amount) : pendingDebt)}
            rate={selectedPayment?.rate}
            amountBs={selectedPayment?.amount_bs ? Math.abs(selectedPayment.amount_bs) : undefined}
            availableBalance={availableBalance}
            onPayDebt={handlePayDebtSubmit}
            // disabled={!activeCard || activeCard.status !== 'active'}
            disabled={false}
            isSpecificPayment={!!(selectedPayment || selectedScheduledPaymentsGroup)}
            isGroupPayment={!!selectedScheduledPaymentsGroup}
            isProcessing={isProcessingPayment}
          />
          
          <Dialog open={showPayConsumptionDialog} onOpenChange={setShowPayConsumptionDialog}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Pagar Consumo</DialogTitle>
                <DialogDescription>
                  Ingresa el monto y la descripción del pago de consumo.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">
                    Monto ($)
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="amount"
                      type="number"
                      value={payConsumptionAmount}
                      onChange={(e) => setPayConsumptionAmount(e.target.value)}
                      className="w-full"
                      placeholder="Ej: 500.00"
                      min="0"
                      step="0.01"
                      disabled={isProcessingPayment}
                    />
                    {payConsumptionAmount && parseFloat(payConsumptionAmount) < 10 ? (
                      <p className="text-red-500 text-sm mt-1">
                        El monto a pagar no puede ser menor a $10.
                      </p>
                    ) : activeCard && parseFloat(payConsumptionAmount) > activeCard.balance && (
                      <p className="text-red-500 text-sm mt-1">
                        Advertencia: El monto excede tu saldo disponible.
                      </p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Descripción
                  </Label>
                  <Textarea
                    id="description"
                    value={payConsumptionDescription}
                    onChange={(e) => setPayConsumptionDescription(e.target.value)}
                    className="col-span-3"
                    placeholder="Detalla el propósito de este pago (requerido)"
                    required
                    rows={3}
                    disabled={isProcessingPayment}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setShowPayConsumptionDialog(false)}
                  disabled={isProcessingPayment}
                >
                  Cancelar
                </Button>
                <Button 
                  type="button"
                  onClick={handlePayConsumption}
                  disabled={!payConsumptionAmount || !payConsumptionDescription.trim() || isProcessingPayment ||
                    !activeCard || activeCard.status !== 'active' || isBlocked ||
                    parseFloat(payConsumptionAmount) > (activeCard?.balance || 0) || parseFloat(payConsumptionAmount) < 10}
                >
                  {isProcessingPayment ? (
                    <>
                      <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
                      Procesando...
                    </>
                  ) : 'Confirmar Pago'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </ThemeBackground>
    </div>
  );
};

export default Dashboard;