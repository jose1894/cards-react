import React, { useCallback, useEffect, useState } from 'react';
import axiosInstance from '@/config/axiosInstance';
import { useToast } from '@/hooks/use-toast';
import { useZone } from '@/contexts';
import LoadingSpinner from '@/components/LoadingSpinner';

export type Account = {
  id: number | string;
  zone_id: number | string;
  bank_id: number | string;
  name?: string;
  account_number?: string | null;
  account_name?: string | null;
  account_mobile?: string | null;
  account_type_id?: string | null;
  account_id?: string | null; // CI
  account_type?: string | null;
  status?: string;
  bank?: Record<string, unknown> | null;
  payment_methods?: Array<{ id: number; name: string; slug: string }>;
  [k: string]: unknown;
};

type Props = {
  bankId: number | string;
  compact?: boolean;
  onSelect?: (payload: { accountId: number | string; paymentMethodId: number }) => void;
  selected?: string | null; // optional preselected value in format `${accountId}::${paymentMethodId}`
  zoneId?: string | number | null;
};

const AccountsByPaymentMethod: React.FC<Props> = ({ bankId, compact = false, onSelect, selected: selectedProp = null, zoneId }) => {
  const { selectedZone } = useZone();
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selected, setSelected] = useState<string | null>(selectedProp);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const zone_id = zoneId ?? selectedZone?.id ?? null;
      if (!zone_id) {
        setAccounts([]);
        return;
      }
      const body = { zone_id, bank_id: bankId };
      const resp = await axiosInstance.post('/auth/accounts', body);
      const payload = resp.data;
      const list: Account[] = Array.isArray(payload)
        ? (payload as Account[])
        : (payload && Array.isArray(payload.data) ? (payload.data as Account[]) : []);
      // Filtrar por bank_id y zone_id como medida adicional en cliente
      const zoneIdStr = String(zone_id);
      const bankIdStr = String(bankId);
      const filtered = (list || []).filter((a) => {
        const aRecord = a as Record<string, unknown>;
        const aZone = a.zone_id ?? (aRecord.zone_id as unknown);
        const aBank = a.bank_id ?? (aRecord.bank_id as unknown) ?? (a.bank && ((a.bank as Record<string, unknown>).id as unknown));
        return String(aZone) === zoneIdStr && String(aBank) === bankIdStr;
      });
      setAccounts(filtered || []);
    } catch (error: unknown) {
      let message = 'Error al cargar cuentas';
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const maybe = error as any;
      if (maybe?.response?.data?.message) message = maybe.response.data.message;
      toast.error({ title: 'Error', description: String(message) });
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, [bankId, selectedZone?.id, toast]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    setSelected(selectedProp);
  }, [selectedProp]);

  if (loading) return <div className="py-2"><LoadingSpinner size={20} /></div>;
  if (!accounts || accounts.length === 0) return <div className="text-sm text-gray-600 dark:text-gray-300 py-2">No hay cuentas disponibles para este banco y zona.</div>;

  // Agrupar por método de pago (preservando id y nombre)
  const groupsMap = new Map<number, { id: number; name: string; slug?: string; accounts: Account[] }>();
  accounts.forEach((account) => {
    const methods = Array.isArray(account.payment_methods) && account.payment_methods.length > 0
      ? account.payment_methods
      : [{ id: 0, name: 'Desconocido', slug: 'unknown' }];
    methods.forEach((m) => {
      const id = Number(m.id || 0);
      const existing = groupsMap.get(id);
      if (!existing) {
        groupsMap.set(id, { id, name: m.name || String(m.slug || 'Otros'), slug: m.slug, accounts: [account] });
      } else {
        existing.accounts.push(account);
      }
    });
  });
  const groups = Array.from(groupsMap.values());

  const radioName = `selected_payment_option_${bankId}`;

  const handleChange = (value: string) => {
    setSelected(value);
    if (onSelect) {
      const [accountIdStr, paymentMethodIdStr] = String(value).split('::');
      onSelect({ accountId: accountIdStr, paymentMethodId: Number(paymentMethodIdStr) });
    }
  };

  return (
    <div className="space-y-4 py-2">
      <div className="text-sm text-muted-foreground">Seleccione un método de pago (requerido)</div>
      {groups.map((g) => (
        <div key={g.id} className="mb-4">
          <div className="font-semibold text-sm text-gray-900 dark:text-white mb-2">{g.name}:</div>
          {g.accounts.map((a) => {
            const value = `${a.id}::${g.id}`;
            const isPagoMovil = String(g.name).toLowerCase().includes('pago') || String(g.name).toLowerCase().includes('móvil') || String(g.name).toLowerCase().includes('pagomovil');
            return (
              <label key={String(a.id) + '-' + g.id} className="flex items-start gap-3 mb-3 pl-3">
                <input
                  type="radio"
                  name={radioName}
                  value={value}
                  checked={selected === value}
                  onChange={() => handleChange(value)}
                  className="mt-1"
                />
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  {/* Render detalles según tipo */}
                  {isPagoMovil ? (
                    <>
                      <div>CI/Rif: <b>{a.account_type_id}-{a.account_id ?? '—'}</b></div>
                      <div>Telefono: <b>{a.account_mobile ?? '—'}</b></div>
                    </>
                  ) : (
                    <>
                      <div>CI/Rif: <b>{a.account_type_id}-{a.account_id ?? '—'}</b></div>
                      <div>Titular: <b>{a.account_name}</b></div>
                      {a.account_type && <div>Tipo cuenta: <b>{a.account_type}</b></div>}
                      <div>Numero Cuenta: <b>{a.account_number}</b></div>
                    </>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      ))}
      {/* Nota de validación visible siempre (puedes cambiar a mostrar solo al submit) */}
      {!selected && (
        <div className="text-xs text-red-600 dark:text-red-400">Debe seleccionar un método de pago antes de continuar.</div>
      )}
    </div>
  );
};

export default AccountsByPaymentMethod;
