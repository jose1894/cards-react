## Instrucciones rápidas para agentes de IA (mindful-wallet-display)
## Instrucciones rápidas para agentes de IA (mindful-wallet-display)

Breve: este repo es una SPA React + Vite + TypeScript. Usa React Context + custom hooks para estado y servicios HTTP con una instancia central de Axios. UI: Tailwind + shadcn-ui wrappers.

1) Arquitectura y flujos clave
- Pages (entrada): `src/pages/*` (ej. `Dashboard.tsx`, `Index.tsx`). `Dashboard` orquesta datos mediante `useDashboard`.
- Contexts globales: `src/contexts/` — `AuthContext`, `CardContext`, `SidebarContext`. Usa `useAuth()` y `useCard()` para acceder a usuario/tarjeta.
- Servicios HTTP: `src/services/*` (axiosInstance en `src/config/axiosInstance.ts`). Servicios exportan tipos e interfaces (p. ej. `PaymentRecord` en `PaymentRecordService.tsx`).
- Hooks importantes: `src/hooks/useDashboard.ts`, `src/hooks/usePaymentRecordService.ts`, `src/hooks/useScheduledPaymentsService.ts`, `src/hooks/useToast.ts`, `src/hooks/useCardStatus.ts`.

2) Convenciones del proyecto
- Alias de import: `@/` (mantener). No cambies paths sin actualizar imports.
- Tipos: centralizar o re-exportar desde `src/types/` cuando cambias shapes de API.
- Barrels: se prefieren `index.ts` re-exportadores en features/services para imports limpios.

3) Patrones y trampas específicas
- Fast-refresh: los archivos que exportan componentes React no deben exportar utilidades/constantes que no sean componentes; esto rompe hot-reload. Si necesitas utilidades, muévelas a `src/lib/` o `src/hooks/`.
- Efectos y dependencias: evita usar objetos completos en deps de `useEffect`. Usa propiedades primarias estables (p. ej. `activeCard?.id`) o memoiza funciones/servicios.
- Servicios como hooks: si un servicio devuelve funciones que usan hooks, conviértelo en hook (`useXService`) para evitar regenerar funciones en cada render.
- Fechas: en varios sitios se suma un offset manual para evitar desfases de zona horaria (ver `DashboardContent.tsx`) — respeta esta normalización.
- PaymentRecord shape: backend puede devolver `scheduled_payment_id` o `scheduledPaymentId`; la interfaz `PaymentRecord` en `src/services/PaymentRecordService.tsx` cubre ambos campos. Cuando compares IDs, conviértelos a string para robustez.

4) Debugging de peticiones repetidas
- Causa común: efectos que se re-ejecutan por dependencias inestables o servicios que retornan nuevas funciones cada render.
- Qué revisar: `useDashboard` deps, servicios convertidos en factories (convierte a hooks y memoiza con `useCallback`), `axiosInstance` interceptores.
- Timeout: `axiosInstance` usa `timeout: 25000` (25s). Si ves errores "timeout of 25000ms exceeded", verifica que `API_URL` apunte al backend correcto y que el backend responda a preflight OPTIONS (CORS).

5) Comandos y flujo de desarrollo
- Instalar: `npm i`
- Typecheck rápido: `npx tsc --noEmit` (ejecutar a menudo al mover/renombrar archivos).
- Dev: `npm run dev` (Vite)
- Build: `npm run build` y `npm run preview`
- Test (si se añade): `npm run test` (configure Vitest si aún no existe)

6) Migración incremental recomendada
- Crear barrels (`index.ts`) para features/services antes de mover archivos.
- Mover 1-2 archivos a la vez usando `git mv` para preservar historial.
- Ejecutar `npx tsc --noEmit` y `npm run dev` tras cada pequeño cambio.

7) Archivos de referencia rápidos (levanta primero)
- `src/hooks/useDashboard.ts` — flujo de datos para el Dashboard.
- `src/components/DashboardContent.tsx` — UI del dashboard, card status, pagos.
- `src/contexts/AuthContext.tsx`, `src/contexts/CardContext.tsx` — login/logout y selección de tarjeta.
- `src/config/axiosInstance.ts` — configuración global de axios (timeout, token interceptor).
- `src/services/PaymentRecordService.tsx` — tipo `PaymentRecord` y getPaymentRecords.

8) Cambios/decisiones recientes que importan
- Se migró UI específica de tarjetas a `src/features/cards` en la rama `feature/refactor-cards` (varios re-exports añadidos para compatibilidad).
- Algunos servicios se convirtieron en hooks (`useUserService`, `usePaymentRecordService`) para estabilizar referencias y evitar re-render loops.

Si necesitas editar código que depende del API, pide un ejemplo de payload o pega la respuesta JSON para ajustar tipos. Después de aplicar cambios estructurales, siempre corre `npx tsc --noEmit` y luego `npm run dev`.

Si algo aquí está incompleto o quieres que añada snippets de codemod/ts-morph para automatizar renames, dime y los genero.
