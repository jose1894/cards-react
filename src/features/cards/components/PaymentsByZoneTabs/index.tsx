import React from 'react';
import ZoneTabs from './ZoneTabs';
import type { ScheduledPayment } from '@/services/ScheduledPaymentsService.tsx';

type Zone = { id?: number | string | null; name: string };

type Props = {
  scheduledPayments: ScheduledPayment[];
  zones?: Zone[];
  isPaying?: boolean;
  availableBalance?: number;
  onOpenGroup: (group: { dueDate: string; payments: ScheduledPayment[]; totalRemaining: number; totalBs: number }) => void;
  activeZoneId?: number | string | null;
  onZoneChange?: (zoneId: string) => void;
};

export default function PaymentsByZoneTabs({ scheduledPayments, zones, isPaying, availableBalance, onOpenGroup, activeZoneId, onZoneChange }: Props) {
  return (
    <ZoneTabs
      zones={zones}
      scheduledPayments={scheduledPayments}
      isPaying={isPaying}
      availableBalance={availableBalance}
      onOpenGroup={onOpenGroup}
      value={activeZoneId !== undefined && activeZoneId !== null ? String(activeZoneId) : undefined}
      onValueChange={onZoneChange}
    />
  );
}
