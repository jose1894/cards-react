## Instrucciones para agentes de IA (mindful-wallet-display)

Breve: SPA React + Vite + TypeScript. Estado global con React Context + custom hooks. HTTP via instancia central de Axios. UI con Tailwind y wrappers de shadcn-ui.

**Arquitectura General**
- Router: `BrowserRouter` con rutas públicas y protegidas. Ver [src/App.tsx](src/App.tsx).
- Proveedores: Orden crítico de providers — `ZoneProvider` debe envolver a `AuthProvider`, luego `CardProvider` y `SidebarProvider`. Ejemplo en [src/App.tsx](src/App.tsx#L52-L84).
- Estado: `AuthContext` gestiona sesión/usuario; `ZoneContext` maneja zonas; `ProtectedRoute` valida auth y verificación. Ver [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx), [src/contexts/ZoneContext.tsx](src/contexts/ZoneContext.tsx), [src/components/ProtectedRoute.tsx](src/components/ProtectedRoute.tsx).
- Datos remotos: Servicios bajo `src/services/**` usan `axiosInstance` con `API_URL`. Hooks `use*Service` orquestan llamadas y toasts.

**Datos y Servicios**
- Axios: ver [src/config/axiosInstance.ts](src/config/axiosInstance.ts). Añade `Authorization: Bearer <token>` si existe en `localStorage.token` y usa `API_URL` de [src/config/config.ts](src/config/config.ts).
- Servicios: p.ej. [src/services/Payment.tsx](src/services/Payment.tsx), [src/services/RequestCard.tsx](src/services/RequestCard.tsx), [src/services/PaymentRecordService.tsx](src/services/PaymentRecordService.tsx). Usan `axiosInstance` y devuelven `data` normalizados.
- Hooks: p.ej. [src/hooks/usePaymentService.ts](src/hooks/usePaymentService.ts) añade `zone_id: selectedZone.id` al payload; [src/hooks/useUserService.ts](src/hooks/useUserService.ts) actualiza el usuario vía `updateUser()`.
- Tipos: ver [src/types](src/types) para `User`, `Card`, `Transaction`, etc. Ajusta cuando cambien los payloads.

**Zonas y Sesión**
- `ZoneContext`: carga `/zones`, normaliza `{ data: [...] }` o array directo, guarda selección en `sessionStorage['selected_zone']`. Ver [src/contexts/ZoneContext.tsx](src/contexts/ZoneContext.tsx).
- `AuthContext`: guarda `user`, `token`, `emailVerified` en `localStorage`; auto-logout por inactividad (~3 min) con listeners. Ver [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx#L76-L152).
- Configurable: `PRESERVE_ZONE_ON_LOGOUT` en [src/config/config.ts](src/config/config.ts) decide si se preserva la zona al cerrar sesión.

**Flujos Clave**
- Root `/`: si no hay `selectedZone`, redirige a `/zones`; si hay, muestra `HomePage`. Ver `RootRouteElement` en [src/App.tsx](src/App.tsx#L28-L45).
- Login/Registro: tras éxito, si falta zona → `/zones`; si existe → `/dashboard`. Ver [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx#L188-L219).
- Rutas protegidas: `ProtectedRoute` verifica `isAuthenticated` y `emailVerified`. Ver [src/components/ProtectedRoute.tsx](src/components/ProtectedRoute.tsx).

**Convenciones del Proyecto**
- Respuestas: manejar formas variables (`data` vs objeto raíz). Ej.: [PaymentRecordService](src/services/PaymentRecordService.tsx#L10-L19) usa `response.data.data || response.data`.
- Errores: extraer mensajes desde `axios` y mostrar toasts. Ej.: [usePaymentService](src/hooks/usePaymentService.ts#L8-L20) y [usePaymentRecordService](src/hooks/usePaymentRecordService.ts#L16-L27).
- UI: componentes de shadcn bajo [src/components/ui](src/components/ui); usa Tailwind utilitario.

**Debug de Peticiones Repetidas**
- Efectos: revisar deps en `useEffect`/`useCallback` (p.ej., `selectedZone?.id`) para evitar bucles. Ver [useBankService](src/hooks/useBankService.ts#L27-L42).
- Dev StrictMode: Vite/React puede invocar efectos dos veces en modo desarrollo; usa flags `loading` y conserva funciones memoizadas con `useCallback`.
- Interceptores: si ves múltiples reintentos, confirma `axiosInstance` y backoff; interceptores actuales no hacen reintentos.

**Configuración y Comandos**
- Config: edita `API_URL`, `HOST_URL`, `PRESERVE_ZONE_ON_LOGOUT` en [src/config/config.ts](src/config/config.ts).
- Dev: `npm i` y `npm run dev`. Tras cambios de tipos masivos, ejecuta `npx tsc --noEmit` para validar.
- Query Client: está inicializado en [src/App.tsx](src/App.tsx#L46-L50), pero los hooks actuales usan Axios directo.

**Ejemplos Rápidos**
- Nuevo servicio:
	```ts
	// src/services/MyFeature.ts
	import axiosInstance from '@/config/axiosInstance';
	export const getItems = async () => {
		const r = await axiosInstance.get('/my/items');
		return Array.isArray(r.data) ? r.data : r.data?.data ?? [];
	};
	```
- Usar zona en payloads: incluye `zone_id: selectedZone?.id ?? null` como en [usePaymentService](src/hooks/usePaymentService.ts#L24-L33).

**Archivos de Referencia**
- App y Providers: [src/App.tsx](src/App.tsx)
- Axios: [src/config/axiosInstance.ts](src/config/axiosInstance.ts)
- Config: [src/config/config.ts](src/config/config.ts)
- Contexts: [src/contexts](src/contexts)
- Hooks de servicios: [src/hooks](src/hooks)
- Servicios HTTP: [src/services](src/services)

Si editas código que depende del API, solicita payloads reales o pega respuestas JSON para ajustar tipos. Tras cambios estructurales, valida con `npx tsc --noEmit` y luego comprueba en `npm run dev`.

¿Falta algún patrón o flujo? Dime y lo documento con ejemplos y snippets.
