import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axiosInstance from '@/config/axiosInstance';

export type Zone = {
  id: string | number;
  name: string;
  status?: string;
  image?: string;
  icon?: string; // optional icon class or url or relative path from backend
  [k: string]: unknown;
};

type ZoneContextType = {
  zones: Zone[];
  selectedZone: Zone | null;
  selectZone: (z: Zone) => void;
  clearZone: () => void;
  loading: boolean;
};

const ZoneContext = createContext<ZoneContextType | undefined>(undefined);

export const ZONES_SESSION_KEY = 'selected_zone';

export const ZoneProvider = ({ children }: { children: ReactNode }) => {
  const [zones, setZones] = useState<Zone[]>([]);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cargar zonas simuladas o desde API. Aquí hacemos una carga estática para empezar.
    const fetchZones = async () => {
      setLoading(true);
      try {
        // Intentar obtener zonas desde el backend: GET /api/zones
        try {
          const resp = await axiosInstance.get('/zones');
          const payload = resp.data;

          // La API puede devolver { success: true, data: [...] } o directamente un array.
          const list: Zone[] | undefined = Array.isArray(payload)
            ? (payload as Zone[])
            : (typeof payload === 'object' && payload !== null && Array.isArray((payload as Record<string, unknown>).data))
            ? ((payload as Record<string, unknown>).data as Zone[])
            : undefined;

          if (list) {
            setZones(list);
            // Restaurar selección de sessionStorage solo si hay usuario autenticado
            const hasAuth = !!localStorage.getItem('user') || !!localStorage.getItem('token');
            if (hasAuth) {
              const raw = sessionStorage.getItem(ZONES_SESSION_KEY);
              if (raw) {
                try {
                  const parsed = JSON.parse(raw) as Zone;
                  const found = list.find((s) => String(s.id) === String(parsed.id)) || null;
                  setSelectedZone(found);
                } catch (e) {
                  console.warn('Failed to parse zone from sessionStorage', e);
                  setSelectedZone(null);
                }
              }
            } else {
              setSelectedZone(null);
            }
            return;
          }
          console.warn('Unexpected /zones response shape', payload);
          setZones([]);
          setSelectedZone(null);
        } catch (err) {
          console.warn('Failed to fetch zones from API', err);
          // En caso de error, dejamos zones como array vacío y selectedZone en null
          setZones([]);
          setSelectedZone(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchZones();
  }, []);

  const selectZone = (z: Zone) => {
    // Permitir seleccionar zona solo si el usuario está autenticado
    const hasAuth = !!localStorage.getItem('user') || !!localStorage.getItem('token');
    if (!hasAuth) {
      console.warn('Zone selection ignored: user is not authenticated');
      return;
    }
    setSelectedZone(z);
    try {
      sessionStorage.setItem(ZONES_SESSION_KEY, JSON.stringify(z));
    } catch (e) {
      console.warn('Failed to save selected zone to sessionStorage', e);
    }
  };

  const clearZone = () => {
    setSelectedZone(null);
    try {
      sessionStorage.removeItem(ZONES_SESSION_KEY);
    } catch (e) {
      console.warn('Failed to remove selected zone from sessionStorage', e);
    }
  };

  return (
    <ZoneContext.Provider value={{ zones, selectedZone, selectZone, clearZone, loading }}>
      {children}
    </ZoneContext.Provider>
  );
};

export default ZoneContext;
