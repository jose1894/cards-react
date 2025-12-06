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
import PaymentsByZoneTabs from '@/features/cards/components/PaymentsByZoneTabs';
import ZoneTabs from '@/features/cards/components/PaymentsByZoneTabs/ZoneTabs';
import { useZone } from '@/contexts';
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
  // get zones from context early so it's available in all branches
  const { zones } = useZone();
  // controlled selected zone id for ZoneTabs (leave undefined to use ZoneTabs default)
  const [selectedZoneId, setSelectedZoneId] = useState<number | string | null | undefined>(undefined);
  // offcanvas and selected group state must be declared at top-level to keep hooks order stable
  const [offcanvasOpen, setOffcanvasOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<null | { dueDate: string; payments: ScheduledPayment[]; totalRemaining: number; totalBs: number }>(null);
  if (cardsLoading) {
    return (
      <div className="my-10 flex flex-col items-center justify-center h-1/2 gap-4">
        <Loader2Icon className="h-8 w-8 animate-spin text-blue-500" />
        <p className="text-muted-foreground">Cargando información de la tarjeta...</p>
      </div>
    );
  }

  if (activeCard) {
    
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
        <div className="mt-6">
          {/* Zona tabs rendered in DashboardContent for quick access */}
          <h2 className="mb-2 text-2xl font-semibold w-full text-center">Cuotas Agrupadas por Zonas</h2>
          <ZoneTabs
            zones={zones}
            scheduledPayments={scheduledPayments}
            isPaying={isPaying}
            availableBalance={availableBalance}
            onOpenGroup={(group) => {
              setSelectedGroup(group);
              setOffcanvasOpen(true);
            }}
            value={selectedZoneId !== undefined && selectedZoneId !== null ? String(selectedZoneId) : undefined}
            onValueChange={(val) => setSelectedZoneId(val)}
            defaultValue={selectedZoneId !== undefined && selectedZoneId !== null ? String(selectedZoneId) : undefined}
          />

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
              zoneId={selectedZoneId}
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