## Instrucciones rápidas para agentes de IA (mindful-wallet-display)

Breve: este repo es una SPA React + Vite + TypeScript que usa hooks y contextos para manejar estado global, servicios para llamadas API y componentes reutilizables (shadcn-ui + Tailwind). Aquí están los puntos clave para ser productivo rápidamente.

- Arquitectura y flujos
  - Entradas principales: `src/pages/*` (p. ej. `Dashboard.tsx`, `Index.tsx`) compone la UI. `Dashboard` usa `useDashboard` para orquestar datos.
  - State global: `src/contexts/` proporciona `AuthContext`, `CardContext`, `SidebarContext`. Use `useAuth()` y `useCard()` para obtener usuario y tarjetas.
  - Servicios HTTP: `src/services/*` contienen funciones que llaman la API mediante `axiosInstance` (p. ej. `ScheduledPaymentsService.tsx`, `PaymentRecordService.tsx`). Estos devuelven datos y manejan `toast` en errores.
  - Hooks clave: `src/hooks/useDashboard.ts` (carga payments, paymentRecords y coordina acciones de pago), `use-card-status` y `use-toast`.

- Convenciones del proyecto
  - Rutas de import: se usa alias `@/` (ej. `@/services/...`) - respétalo al agregar nuevos módulos.
  - Tipos: los servicios exportan interfaces (p. ej. `ScheduledPayment` en `ScheduledPaymentsService.tsx`) y las props de componentes usan esos tipos.
  - UI: componentes de `src/components/ui/*` (shadcn) y utilidades Tailwind. Prefiere clases utilitarias y componentes existentes para mantener consistencia.

- Comportamientos observables y patrones importantes
  - Fechas: se normalizan manualmente para evitar desfases por zona horaria (p. ej. en `DashboardContent.tsx` se suma un offset). Evita usar `toLocaleString` sobre strings sin parsear primero.
  - Pagos programados: `useDashboard` carga `scheduledPayments` y `paymentRecords`. Para deshabilitar acciones (p. ej. botón "Pagar") comprueba `payment.status` y si existe un `paymentRecord` con `status === 'pending'` para ese scheduledPayment.
  - Logout: `AuthContext.logout()` limpia `localStorage`, `sessionStorage` y la cache del navegador.

- Comandos de desarrollo y build
  - Instalar: `npm i` (repositorio creado con Vite/bun compatible; README sugiere Node + npm).
  - Dev: `npm run dev` (inicia Vite).
  - Build: `npm run build` y `npm run preview` según configuración estándar de Vite.

- Integraciones externas
  - API base: `src/config/config.ts` define `API_URL` y `HOST_URL`. Las llamadas usan `axiosInstance` en `src/config/axiosInstance.ts`.
  - Toasts: se usa hook `use-toast` para notificaciones.

- Qué evitar y decisiones seguras
  - No cambies rutas de alias `@/` ni la forma de exportar servicios sin actualizar imports.
  - Mantener las interfaces exportadas por servicios al modificar shape de la API.

- Archivos de referencia rápido
  - `src/hooks/useDashboard.ts` — flujo principal de datos para `Dashboard`.
  - `src/contexts/AuthContext.tsx`, `src/contexts/CardContext.tsx` — gestión auth y tarjetas.
  - `src/services/ScheduledPaymentsService.tsx` — interfaz y métodos para pagos programados.
  - `src/components/DashboardContent.tsx` — representación de los pagos y botones de acción.

Si algo no está claro (por ejemplo, formato exacto de respuesta de la API), pide el endpoint y un ejemplo de payload en la consola de desarrollo para validar antes de editar código que dependa de esa forma.

Fin.
