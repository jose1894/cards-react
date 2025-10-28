import { useContext } from 'react';
import ZoneContext from './ZoneContext';

export const useZone = () => {
  const ctx = useContext(ZoneContext);
  if (!ctx) throw new Error('useZone must be used within ZoneProvider');
  return ctx;
};

export default useZone;
