import { useEffect, useState, useCallback } from 'react';
import axiosInstance from '@/config/axiosInstance';
import { useToast } from '@/hooks/use-toast';
import { useZone } from '@/contexts';

export type Bank = {
  id: number | string;
  name: string;
  icon?: string | null;
  status?: string;
  [k: string]: unknown;
};

export const useBankService = (zoneIdParam?: string | number | null) => {
  const { selectedZone } = useZone();
  const { toast } = useToast();
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchBanks = useCallback(async () => {
    setLoading(true);
    try {
      const zone_id = zoneIdParam ?? selectedZone?.id ?? null;
      const params = zone_id ? { zone_id } : {};
      const resp = await axiosInstance.get('/auth/banks', { params });
      const payload = resp.data;
      const list: Bank[] = Array.isArray(payload)
        ? (payload as Bank[])
        : (payload && Array.isArray(payload.data) ? (payload.data as Bank[]) : []);
      setBanks(list || []);
    } catch (error: unknown) {
      let message = 'Error al cargar los bancos';
      // extraer mensaje si viene de axios
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const maybe = error as any;
      if (maybe?.response?.data?.message) message = maybe.response.data.message;
      toast.error({ title: 'Error', description: String(message) });
      setBanks([]);
    } finally {
      setLoading(false);
    }
  }, [toast, selectedZone?.id, zoneIdParam]);

  useEffect(() => {
    fetchBanks();
  }, [fetchBanks]);

  return { banks, loading, refresh: fetchBanks } as const;
};

export default useBankService;
