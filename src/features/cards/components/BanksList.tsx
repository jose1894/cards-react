import React from 'react';
import useBankService from '@/hooks/useBankService';
import { HOST_URL } from '@/config/config';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import AccountsByPaymentMethod from './AccountsByPaymentMethod';
import type { Bank } from '@/hooks/useBankService';

type BanksListProps = {
  compact?: boolean;
  onPaymentMethodSelect?: (payload: { bankId: number | string; accountId: number | string; paymentMethodId: number }) => void;
  zoneId?: string | number | null;
};

const BanksList: React.FC<BanksListProps> = ({ compact = false, onPaymentMethodSelect, zoneId }) => {
  const { banks } = useBankService(zoneId);

  const activeBanks = (banks || []).filter((b) => String(b.status || '').toLowerCase() === 'active');

  if (activeBanks.length === 0) return <div className="text-sm text-gray-500">No hay bancos disponibles.</div>;

  return (
    <Accordion type="single" collapsible className="space-y-2">
      {activeBanks.map((b: Bank) => {
        const imgPath = (b as unknown as Record<string, string | undefined>).image_url || b.icon;
        const imgSrc = imgPath ? `${HOST_URL}/${String(imgPath).replace(/^\/+/, '')}` : undefined;
        return (
          <AccordionItem key={String(b.id)} value={`bank-${b.id}`}>
            <AccordionTrigger>
              <div className="flex items-center gap-4 w-full">
                {imgSrc ? (
                  <img src={imgSrc} alt={b.name} className="w-20 h-10 object-contain" />
                ) : (
                  <div className="w-20 h-10 bg-gray-200 rounded flex items-center justify-center">{(b.name || '').charAt(0)}</div>
                )}
                <div className="flex-1 text-left">
                  <div className="font-bold text-gray-900 dark:text-white">{b.name}</div>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-2">
                <AccountsByPaymentMethod
                  bankId={b.id}
                  compact={compact}
                  zoneId={zoneId}
                  onSelect={(p) => onPaymentMethodSelect?.({ bankId: b.id, accountId: p.accountId, paymentMethodId: p.paymentMethodId })}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
};

export default BanksList;
