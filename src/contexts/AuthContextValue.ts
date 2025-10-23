import { createContext } from 'react';
import type { AuthContextType } from './AuthContext';

// Separamos la creación del contexto en su propio archivo para evitar mezclar
// exports de valores no-component con componentes (mejora para fast-refresh).
// Exportamos el contexto tipado como AuthContextType | undefined para evitar `any`.
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export default AuthContext;
