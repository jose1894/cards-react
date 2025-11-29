import React, { useMemo, useRef, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import PaymentsByZoneView from './PaymentsByZoneView';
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

type Zone = { id?: number | string | null; name: string };

type Props = {
  zones?: Zone[] | ZoneGroup[]; // accept either raw zones or pre-grouped
  scheduledPayments?: ScheduledPayment[];
  isPaying?: boolean;
  availableBalance?: number;
  onOpenGroup: (group: GroupedPayment) => void;
  defaultValue?: string;
  value?: string;
  onValueChange?: (val: string) => void;
};

function safeNumber(value: any) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function ZoneTabs({ zones, scheduledPayments = [], isPaying, availableBalance, onOpenGroup, defaultValue, value, onValueChange }: Props) {
  // Build grouped zones from scheduledPayments and provided zones list
  const groupedZones: ZoneGroup[] = useMemo(() => {
    // detect if zones already look grouped
    const looksGrouped = zones && zones.length > 0 && (zones as any)[0] && 'groups' in (zones as any)[0];
    if (looksGrouped) return (zones as unknown as ZoneGroup[]);

    const zoneMap = new Map<string, string>();
    if (zones) {
      (zones as Zone[]).forEach((z) => zoneMap.set(String(z.id ?? 'null'), z.name || 'Sin Zona'));
    }

    const zonesAccumulator = new Map<string, Map<string, ScheduledPayment[]>>();
    for (const p of scheduledPayments) {
      const rawZoneId = (p as any).zone?.id ?? (p as any).zone_id ?? null;
      const zoneKey = rawZoneId === null || rawZoneId === undefined ? 'null' : String(rawZoneId);
      const due = (p as any).due_date ? new Date((p as any).due_date).toISOString().slice(0, 10) : 'unknown';
      if (!zonesAccumulator.has(zoneKey)) zonesAccumulator.set(zoneKey, new Map());
      const zoneMapByDate = zonesAccumulator.get(zoneKey)!;
      if (!zoneMapByDate.has(due)) zoneMapByDate.set(due, []);
      zoneMapByDate.get(due)!.push(p);
    }

    const result: ZoneGroup[] = [];
    for (const [zoneKey, mapByDate] of zonesAccumulator.entries()) {
      const firstPayments = mapByDate.values().next().value as ScheduledPayment[] | undefined;
      const firstPayment = firstPayments ? firstPayments[0] : undefined;
      const relatedZoneName = (firstPayment as any)?.zone?.name;
      const zoneNameFromProvided = zoneMap.get(zoneKey);
      const zoneName = relatedZoneName ?? zoneNameFromProvided ?? (zoneKey === 'null' ? 'Sin Zona' : `Zona ${zoneKey}`);
      const groups: GroupedPayment[] = [];

      for (const [due, payments] of mapByDate.entries()) {
        let totalRemaining = 0;
        let totalBs = 0;
        for (const pay of payments) {
          totalRemaining += safeNumber((pay as any).remaining_amount ?? (pay as any).amount ?? (pay as any).amount_due ?? 0);
          totalBs += safeNumber((pay as any).amount_bs ?? (pay as any).amountBs ?? (pay as any).equivalent_bs ?? 0);
        }
        groups.push({ dueDate: due, payments, totalRemaining, totalBs });
      }

      groups.sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));
      result.push({ zoneId: zoneKey === 'null' ? null : zoneKey, zoneName, groups });
    }

    // Ensure all provided zones exist even if they have no payments
    if (zones && !looksGrouped) {
      (zones as Zone[]).forEach((z) => {
        const key = String(z.id ?? 'null');
        if (!result.find((r) => String(r.zoneId ?? 'null') === key)) {
          result.push({ zoneId: z.id ?? null, zoneName: z.name || 'Sin Zona', groups: [] });
        }
      });
    }

    // Ensure there is always a 'Sin Zona' tab
    if (!result.find((r) => r.zoneId === null)) {
      result.push({ zoneId: null, zoneName: 'Sin Zona', groups: [] });
    }

    // Place 'Sin Zona' as the first tab for clarity, then sort others by name
    result.sort((a, b) => {
      const aIsNull = a.zoneId === null;
      const bIsNull = b.zoneId === null;
      if (aIsNull && !bIsNull) return -1; // Sin Zona first
      if (!aIsNull && bIsNull) return 1;
      return a.zoneName.localeCompare(b.zoneName);
    });

    return result;
  }, [zones, scheduledPayments]);

  const safeGrouped = groupedZones && groupedZones.length > 0 ? groupedZones : [{ zoneId: null as null, zoneName: 'Sin Zona', groups: [] }];

  const first = safeGrouped && safeGrouped.length > 0 ? safeGrouped[0] : null;
  const dv = defaultValue ?? (first ? String(first.zoneId ?? 'sin-zona') : 'sin-zona');

  const tabsProps: any = { className: 'w-full min-h-full overflow-y-auto' };
  if (value !== undefined) tabsProps.value = value;
  else tabsProps.defaultValue = dv;
  if (onValueChange) tabsProps.onValueChange = onValueChange;

  const tabsListRef = useRef<HTMLDivElement | null>(null);
  const currentValue = value !== undefined ? value : dv;

  useEffect(() => {
    const container = tabsListRef.current;
    if (!container) return;
    // enable momentum scrolling on iOS
    try {
      (container.style as any).WebkitOverflowScrolling = 'touch';
    } catch (e) {}

    function centerButtonInContainer(containerEl: HTMLElement, btnEl: HTMLElement) {
      try {
        const containerRect = containerEl.getBoundingClientRect();
        const btnRect = btnEl.getBoundingClientRect();
        const offset = btnRect.left - containerRect.left - (containerRect.width / 2 - btnRect.width / 2);
        containerEl.scrollBy({ left: offset, behavior: 'smooth' });
      } catch (e) {
        if (typeof btnEl.scrollIntoView === 'function') {
          btnEl.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' } as ScrollIntoViewOptions);
        }
      }
    }

    const tryScroll = () => {
      // force immediate jump to start so first tab becomes visible
      container.scrollTo({ left: 0, behavior: 'auto' });
      // center the active tab after layout settles
      requestAnimationFrame(() => {
        const btn = container.querySelector(`button[value="${String(currentValue)}"]`) as HTMLElement | null;
        if (btn) {
          centerButtonInContainer(container, btn);
        }
      });
    };

    // wait for layout & fonts to settle
    setTimeout(() => tryScroll(), 50);
  }, [currentValue, safeGrouped.length]);

  useEffect(() => {
    // On initial groups load, ensure the first zone WITH payments is visible.
    const container = tabsListRef.current;
    if (!container) return;
    const firstWithPayments = safeGrouped.find((z) => z.groups && z.groups.length > 0);
    if (!firstWithPayments) return;
    const key = String(firstWithPayments.zoneId ?? 'sin-zona');
    const btn = container.querySelector(`button[value="${key}"]`) as HTMLElement | null;
    if (!btn) return;
    const containerRect = container.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const fullyVisible = btnRect.left >= containerRect.left && btnRect.right <= containerRect.right;
    if (!fullyVisible && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' } as ScrollIntoViewOptions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeGrouped]);

  return (
    // @ts-ignore allow passing value/defaultValue generically
    <Tabs {...tabsProps}>
      {/* Mobile: horizontal scroll wrapper with snapping; Desktop (sm and up): grid */}
      <div
        ref={tabsListRef}
        className="w-full overflow-x-auto snap-x snap-mandatory px-4 sm:px-0"
        style={{ scrollPaddingInline: '1rem' }}
      >
        <TabsList className="sm:block md:flex md:flex-row lg:flex lg:flex-row gap-3 whitespace-nowrap sm:gap-2 items-center">
          {safeGrouped.map((z) => (
            <TabsTrigger
              key={String(z.zoneId ?? 'sin-zona')}
              value={String(z.zoneId ?? 'sin-zona')}
                className="md:flex-1 flex-shrink-0 snap-center inline-flex items-center justify-between gap-3 px-4 py-2 rounded-2xl whitespace-normal bg-neutral-100 hover:bg-neutral-200 min-w-[80vw] max-w-[92vw] sm:min-w-0"
            >
              <span className="font-medium text-sm truncate text-left">{z.zoneName}</span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-700">{z.groups.reduce((acc, g) => acc + g.payments.length, 0)}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {safeGrouped.map((z) => (
        <TabsContent key={`content-${String(z.zoneId ?? 'sin-zona')}`} value={String(z.zoneId ?? 'sin-zona')} className="mt-2 p-2">
          <div className="min-w-0">
            <PaymentsByZoneView zone={z} isPaying={isPaying} availableBalance={availableBalance} onOpenGroup={onOpenGroup} />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
