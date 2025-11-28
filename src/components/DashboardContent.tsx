import React, { useState } from 'react';
import { motion } from 'framer-motion';
import CreditCard from '@/features/cards/components/CreditCard';
import { Button } from '@/components/ui/button';
import { 
  BanknoteIcon, 
  PlusCircleIcon,
  SendIcon,
  ClockIcon,
  AlertCircleIcon,
  InfoIcon,
  Loader2Icon
} from 'lucide-react';
import { type ScheduledPayment } from '@/services/ScheduledPaymentsService.tsx';
import PayDebtOffcanvas from '@/features/cards/components/PayDebtOffcanvas';
import CardStatusBadge from '@/features/cards/components/CardStatusBadge';
import { BlockedCardAlert } from '@/features/cards/components/cardStatus/BlockedCardAlert';
import { GracePeriodCounter } from '@/features/cards/components/cardStatus/GracePeriodCounter';
import { PenaltyFeeNotice } from '@/features/cards/components/cardStatus/PenaltyFeeNotice';
import { CreditLimitReducedAlert } from '@/features/cards/components/cardStatus/CreditLimitReducedAlert';
import { CancelledCardAlert } from '@/features/cards/components/cardStatus/CancelledCardAlert';
import { Card } from '@/types/Card';
import { User } from '@/types/User';
import { CardRequest } from '@/types/CardRequest';
import { CardStatus } from '@/features/cards/context/helpers';
import type { PaymentRecord } from '@/types/PaymentRecord';

interface DashboardContentProps {
  cardsLoading: boolean;
  activeCard: Card | null;
  scheduledPayments: ScheduledPayment[];
  paymentRecords: PaymentRecord[];
  user: User | null;
  availableBalance: number;
  pendingDebt: number;
  requests: CardRequest[];
  isRequesting: boolean;
  isPaying: boolean;
  handlePayScheduledPayment: (payment: ScheduledPayment) => void;
  setShowExtensionDialog: (show: boolean) => void;
  setShowPayConsumptionDialog: (show: boolean) => void;
  setShowPayDebtDialog: (show: boolean) => void;
  handleCardRequest: () => void;
  isBlocked: boolean;
  statusLevel: CardStatus | string;
  daysRemaining: number;
  formattedDueAmount: string;
  penaltyFee?: number;
  lateSince: string;
  handlePayScheduledGroup: (
    payments: ScheduledPayment[],
    amount: number,
    reference: string,
    description: string,
    paymentSelection?: { bankId?: number | string; accountId?: number | string; paymentMethodId?: number }
  ) => Promise<unknown>;
}

export const DashboardContent: React.FC<DashboardContentProps> = ({
  cardsLoading,
  activeCard,
  scheduledPayments,
  paymentRecords,
  user,
  availableBalance,
  pendingDebt,
  requests,
  isRequesting,
  isPaying,
  handlePayScheduledPayment,
  setShowExtensionDialog,
  setShowPayConsumptionDialog,
  setShowPayDebtDialog,
  handleCardRequest,
  isBlocked,
  statusLevel,
  daysRemaining,
  formattedDueAmount,
  penaltyFee,
  lateSince,
  handlePayScheduledGroup,
}) => {

  if (cardsLoading) {
    return (
      <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
        <Loader2Icon className="h-8 w-8 animate-spin text-blue-500" />
        <p className="text-muted-foreground">Cargando información de la tarjeta...</p>
      </div>
    );
  }

  if (activeCard) {
    const unpaidPayments = scheduledPayments.filter(p => p.status !== 'paid');

    // Agrupar pagos por fecha (YYYY-MM-DD) y totalizar montos
    const groupedByDate = Object.values(
      unpaidPayments.reduce<Record<string, { dueDate: string; payments: ScheduledPayment[]; totalRemaining: number; totalBs: number }>>((acc, p) => {
        const dateKey = new Date(p.due_date).toISOString().split('T')[0];
        if (!acc[dateKey]) {
          acc[dateKey] = { dueDate: dateKey, payments: [], totalRemaining: 0, totalBs: 0 };
        }
        acc[dateKey].payments.push(p);
        acc[dateKey].totalRemaining += Number(p.remaining_amount || 0);
        if (p.amount_bs) acc[dateKey].totalBs += Number(p.amount_bs || 0);
        return acc;
      }, {})
    ).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    const [offcanvasOpen, setOffcanvasOpen] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<null | { dueDate: string; payments: ScheduledPayment[]; totalRemaining: number; totalBs: number }>(null);
    return (
      <>
        <CreditCard 
          cardNumber={activeCard.card_number}
          cardHolder={user?.full_name || ''}
          expiryDate={activeCard.expiry_date}
          balance={activeCard.balance}
          creditLimit={activeCard.credit_limit}
          availableCredit={availableBalance}
          pendingDebt={pendingDebt}
          status={activeCard.status}
          card_blocked={activeCard.card_blocked}
        />
        
  {statusLevel && (
    <CardStatusBadge
      status={
        statusLevel === 'active'
          ? 'current'
          : statusLevel === 'cancelled'
          ? 'cancelled'
          : statusLevel === 'blocked'
          ? 'blocked'
          : statusLevel === 'late_level_1'
          ? 'late_level_1'
          : statusLevel === 'late_level_2'
          ? 'late_level_2'
          : 'current'
      }
    />
  )}
        {isBlocked && (
          <BlockedCardAlert 
            blockedSince={lateSince} 
            dueAmount={activeCard.due_amount} // Usar activeCard.due_amount directamente
          />
        )}
        {statusLevel && statusLevel.includes('late_') && daysRemaining > 0 && (
          <GracePeriodCounter endDate={activeCard.grace_period_end} />
        )}
        {statusLevel === 'late_level_2' && (
          <CreditLimitReducedAlert 
            originalLimit={activeCard.credit_limit_original || 0}
            currentLimit={activeCard.credit_limit}
          />
        )}
        {activeCard.status === 'cancelled' && <CancelledCardAlert />}
        {/* {penaltyFee && penaltyFee > 0 && (
          <PenaltyFeeNotice penaltyFee={penaltyFee} />
        )} */}

        {/* Tasa BCV */}
        {scheduledPayments.length > 0 && scheduledPayments[0].rate && (
          <div className="mt-4 px-2 text-center text-2xl">
            <span className="text-muted-foreground">Tasa BCV actual: </span>
            <span className="font-semibold">{scheduledPayments[0].rate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs/$</span>
          </div>
        )}

        {/* Fechas de Pago */}
        <div className="mt-6 mx-auto flex overflow-x-auto space-x-4 pb-4 px-4 max-h-[80vh] max-w-[1200px]">
          {groupedByDate.length > 0 ? (
            groupedByDate.map(group => (
              <div key={group.dueDate} className="bg-white p-4 rounded-lg shadow-lg flex flex-col flex-shrink-0 w-[320px] sm:w-[340px]">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Próximo Pago</span>
                </div>
                <div className="mt-1">
                  <p className="text-2xl font-semibold">${Math.abs(group.totalRemaining).toFixed(2)}</p>
                  {group.totalBs > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Equivalente a Bs. {Math.abs(group.totalBs).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Fecha pago: {new Date(new Date(group.dueDate).getTime() + 12 * 60 * 60 * 1000).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  })}
                </p>

                {/* Detalle: listar cada scheduled payment del grupo */}
                <div className="mt-3 space-y-2">
                  {group.payments.map(p => (
                    <div key={p.id} className="flex items-center justify-between text-sm text-muted-foreground">
                      <div>
                        <div>{p.description || 'Cuota'}</div>
                        <div className="text-xs">${Math.abs(p.remaining_amount).toFixed(2)}</div>
                      </div>
                      <div className="text-xs">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            (p.status === 'late') ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200' :
                            (p.status === 'paid') ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200' :
                            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200'
                          }`}
                        >
                          {p.status === 'late' ? 'Atrasado' : p.status === 'partial' ? 'Parcial' : p.status === 'paid' ? 'Pagado':'Pendiente'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

              <div className="mt-auto pt-4">
                <Button
                  onClick={() => { setSelectedGroup(group); setOffcanvasOpen(true); }}
                  className="w-full"
                  variant="default"
                  size="sm"
                  disabled={
                    isPaying ||
                    group.payments.every(p => p.status === 'paid') ||
                    group.payments.some(
                      p => p.payment_records && p.payment_records.some(
                        record => record.scheduled_payment_id === p.id && record.status === 'pending'
                      )
                    )
                  }
                >
                  {isPaying ? (
                    <>
                      <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
                      Pagando...
                    </>
                  ) : (
                    `Pagar (${group.payments.length})`
                  )}
                </Button>
              </div>
              </div>
            ))
          ) : (
            <div className="w-full text-center text-muted-foreground py-4">No hay pagos programados pendientes.</div>
          )}

        {/* Offcanvas para pagar grupo de cuotas */}
        {selectedGroup && (
          <PayDebtOffcanvas
            open={offcanvasOpen}
            onOpenChange={setOffcanvasOpen}
            pendingDebt={selectedGroup.totalRemaining}
            rate={selectedGroup.payments[0]?.rate}
            amountBs={selectedGroup.totalBs}
            availableBalance={availableBalance}
            onPayDebt={(amount, reference, description, paymentSelection) =>
              handlePayScheduledGroup(selectedGroup.payments, amount, reference, description, paymentSelection)
            }
            disabled={false}
            isSpecificPayment={true}
            isProcessing={isPaying}
          />
        )}
        </div>

        <div className="flex flex-col sm:flex-row justify-between gap-2 mt-8 px-2">
          <Button 
            onClick={() => setShowExtensionDialog(true)}
            className="flex-1 gap-2"
            variant="outline"
            // disabled={activeCard.status !== 'active'}
            disabled={true}
          >
            <PlusCircleIcon className="h-4 w-4" />
            <span className=" sm:inline">Solicitar Extensión</span>
          </Button>
          <Button 
            onClick={() => setShowPayConsumptionDialog(true)}
            className="flex-1 gap-2 bg-green-600 text-white hover:bg-green-500"
            variant="outline"
            disabled={activeCard.status !== 'active' || availableBalance <= 0 || isBlocked}
          >
            <BanknoteIcon className="h-4 w-4" />
            <span className="sm:inline">Generar Consumo</span>
          </Button>
          <Button 
            onClick={() => setShowPayDebtDialog(true)}
            className="flex-1 gap-2"
            variant="default"
            // disabled={activeCard.status !== 'active' || pendingDebt <= 0}
            disabled={true}
          >
            <BanknoteIcon className="h-4 w-4" />
            <span className="sm:inline">Pagar 30% Inicial</span>
          </Button>
        </div>
      </>
    );
  }

  if (requests?.length) {
    const pendingRequest = requests.find(req => 
      req.status === 'pending' || req.status === 'PENDING'
    );
    
    if (pendingRequest) {
      return (
        <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
          <div className="flex items-center gap-3 bg-yellow-50 text-yellow-800 px-4 py-3 rounded-lg">
            <ClockIcon className="h-5 w-5" />
            <div>
              <h3 className="font-medium">Solicitud en revisión</h3>
              <p className="text-sm">Tu solicitud de tarjeta está siendo procesada</p>
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-muted-foreground">
              Fecha de solicitud: {new Date(pendingRequest.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      );
    }

    const rejectedRequest = requests.find(req => req.status === 'rejected' || req.status === 'REJECTED');
    if (rejectedRequest) {
      return (
        <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
          <div className="flex items-center gap-3 bg-red-50 text-red-800 px-4 py-3 rounded-lg">
            <AlertCircleIcon className="h-5 w-5" />
            <div>
              <h3 className="font-medium">Solicitud rechazada</h3>
              <p className="text-sm">{rejectedRequest.rejectionReason || 'No cumples con los requisitos'}</p>
            </div>
          </div>
          
          <Button 
            onClick={handleCardRequest}
            className="mt-4 bg-green-600 text-white hover:bg-green-500"
            variant="default"
          >
            <SendIcon className="h-4 w-4" />
            Volver a solicitar
          </Button>
        </div>
      );
    }
  }

  return (
    <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
      <div className="flex items-center gap-3 bg-blue-50 text-blue-800 px-4 py-3 rounded-lg">
        <InfoIcon className="h-5 w-5" />
        <div>
          <h3 className="font-medium">No tienes tarjeta de consumo</h3>
          <p className="text-sm">Solicita tu tarjeta de consumo para empezar a usarla</p>
        </div>
      </div>
      
      <Button 
        onClick={handleCardRequest}
        className="mt-4 bg-green-600 text-white hover:bg-green-500"
        variant="default"
        disabled={isRequesting}
      >
        {isRequesting ? (
          <>
            <Loader2Icon className="h-4 w-4 animate-spin mr-2" />
            Enviando...
          </>
        ) : (
          <>
            <SendIcon className="h-4 w-4" />
            Solicitar tarjeta
          </>
        )}
      </Button>
    </div>
  );
};