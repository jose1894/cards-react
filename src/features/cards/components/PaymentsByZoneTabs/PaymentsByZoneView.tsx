import React from 'react';
import type { ScheduledPayment } from '@/services/ScheduledPaymentsService.tsx';

type GroupedPayment = {
  dueDate: string;
  payments: ScheduledPayment[];
  totalRemaining: number;
  totalBs: number;
};

type ZoneGroup = {
  zoneId: string | number | null;
  zoneName: string;
  groups: GroupedPayment[];
};
import { Button } from '@/components/ui/button';

type Props = {
  zone: ZoneGroup;
  isPaying?: boolean;
  availableBalance?: number;
  onOpenGroup: (group: GroupedPayment) => void;
};

function formatCurrency(n: number) {
  return `$${n.toFixed(2)}`;
}

export default function PaymentsByZoneView({ zone, isPaying, availableBalance, onOpenGroup }: Props) {
  return (
    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {zone.groups.length > 0 ? (
        zone.groups.map((g) => (
          <article key={g.dueDate} className="bg-white rounded-2xl shadow-lg p-4 sm:p-5 flex flex-col">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Próximo Pago</p>
                <h3 className="text-2xl sm:text-3xl font-semibold mt-1">{formatCurrency(g.totalRemaining)}</h3>
                {g.totalBs > 0 && (
                  <p className="text-sm text-muted-foreground mt-1">Equivalente a Bs. <span className="font-medium">{g.totalBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}</span></p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Fecha pago: <span className="font-medium">
                    {(
                      () => { 
                        const d = new Date(g.dueDate); 
                        d.setDate(d.getDate() + 1);
                        return d.toLocaleDateString(); 
                    })()}</span>
                </p>
              </div>
              <div className="flex flex-col items-end">
                <div className="text-sm text-muted-foreground">Cuota</div>
                <div className="mt-2">
                  {(() => {
                    // Disable when at least one scheduled payment has a payment_record with status === 'pending'
                    const groupPending = g.payments.some((scheduled: ScheduledPayment) => {
                      const records = (scheduled as any).payment_records ?? (scheduled as any).paymentRecords ?? [];
                      return Array.isArray(records) && records.some((r: any) => String(r?.status || '') === 'pending');
                    });

                    const disabled = Boolean(isPaying) || groupPending;
                    return (
                      <Button onClick={() => onOpenGroup(g)} disabled={disabled} className="bg-black text-white hover:bg-neutral-800 px-3 py-1.5 text-sm">
                        Pagar ({g.payments.length})
                      </Button>
                    );
                  })()}
                </div>
              </div>
            </div>

            <div className="mt-4 border-t pt-4 space-y-2">
              {g.payments.slice(0, 3).map((p) => (
                <div key={p.id} className="flex items-center justify-between">
                  <div className="text-sm">
                    <div className="font-medium">{p.description || 'Cuota'}</div>
                    <div className="text-xs text-muted-foreground">${Number(p.remaining_amount || 0).toFixed(2)}</div>
                  </div>
                  <div>
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                      p.status === 'late' ? 'bg-red-100 text-red-800' :
                      p.status === 'paid' ? 'bg-green-100 text-green-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>{p.status === 'late' ? 'Atrasado' : p.status === 'partial' ? 'Parcial' : p.status === 'paid' ? 'Pagado' : 'Pendiente'}</span>
                  </div>
                </div>
              ))}

              {g.payments.length > 3 && (
                <div className="text-xs text-muted-foreground">+{g.payments.length - 3} más</div>
              )}
            </div>
          </article>
        ))
      ) : (
        <div className="col-span-full text-center text-muted-foreground p-8">No hay cuotas en esta zona</div>
      )}
    </div>
  );
}
