import React from 'react';
import { TabsTrigger, TabsContent } from '@/components/ui/tabs';
import PaymentsByZoneView from './PaymentsByZoneView';

type Props = {
  zone: ZoneGroup;
  active?: boolean;
  onClick?: () => void;
};

export default function ZoneTab({ zone, active = false, onClick }: Props) {
  const rawId = String(zone?.zoneId ?? 'sin-zona');
  const safeId = rawId.replace(/\s+/g, '-').toLowerCase();
  const tabId = `zone-tab-${safeId}`;
  const panelId = `zone-panel-${safeId}`;

  console.log(zone)

  return (
    <button
      type="button"
      id={tabId}
      role="tab"
      aria-selected={active}
      aria-controls={panelId}
      tabIndex={active ? 0 : -1}
      onClick={onClick}
      className={`inline-flex items-center gap-3 whitespace-nowrap rounded-full px-4 py-2 transition-shadow border ${
        active ? 'bg-white shadow-md border-neutral-200 text-neutral-900' : 'bg-neutral-50 text-neutral-600 hover:shadow-sm border-transparent'
      }`}
    >
      <span className="font-medium">{zone?.zoneName ?? 'Sin Zona'}</span>
      <span className={`text-xs px-2 py-0.5 rounded-full ${active ? 'bg-black text-white' : 'bg-neutral-200 text-neutral-700'}`}>
        {zone?.groups?.length ?? 0}
      </span>
    </button>
  );
}

// Wrapper that uses the existing TabsTrigger component
export function ZoneTrigger({ zone }: { zone?: ZoneGroup }) {
  const rawId = String(zone?.zoneId ?? 'sin-zona');
  const safeId = rawId.replace(/\s+/g, '-').toLowerCase();
  return (
    <TabsTrigger key={safeId} value={rawId} className="inline-flex items-center justify-between gap-3">
      <span className="font-medium">{zone?.zoneName ?? 'Sin Zona'}</span>
      <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-700">{zone?.groups?.length ?? 0}</span>
    </TabsTrigger>
  );
}

// Wrapper that uses the existing TabsContent component and the PaymentsByZoneView child
export function ZoneContent({ zone, isPaying, availableBalance, onOpenGroup }: { zone?: ZoneGroup; isPaying?: boolean; availableBalance?: number; onOpenGroup: (g: any) => void }) {
  const rawId = String(zone?.zoneId ?? 'sin-zona');
  const safeId = rawId.replace(/\s+/g, '-').toLowerCase();
  return (
    <TabsContent key={`content-${safeId}`} value={rawId} className="mt-2">
      {zone ? <PaymentsByZoneView zone={zone} isPaying={isPaying} availableBalance={availableBalance} onOpenGroup={onOpenGroup} /> : <div className="p-6 text-center text-muted-foreground">Sin zona</div>}
    </TabsContent>
  );
}
