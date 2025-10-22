import { createContext } from 'react';

// Separamos la creación del contexto en su propio archivo para evitar mezclar
// exports de valores no-component con componentes (mejora para fast-refresh).
export const AuthContext = createContext<any | undefined>(undefined);

export default AuthContext;
