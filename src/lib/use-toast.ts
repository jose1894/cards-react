// use-toast.ts
import { toast as baseToast } from 'sonner';

export const toast = {
  success: (message: string) => {
    baseToast.success(message, {
      position: 'top-right', // Posición superior derecha
      style: {
        background: '#22c55e', // Color verde para éxito
        color: '#ffffff', // Texto blanco
      },
    });
  },
  error: (message: string) => {
    baseToast.error(message, {
      position: 'top-right',
      style: {
        background: '#ef4444', // Color rojo para errores
        color: '#ffffff',
      },
    });
  },
};