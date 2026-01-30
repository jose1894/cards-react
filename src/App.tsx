import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider, useAuth, ZoneProvider, useZone } from "@/contexts";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import VerifyEmail from "./pages/VerifyEmail";
import { users } from "@/lib/data";
import { SidebarProvider } from "./contexts/SidebarContext";
import EmailVerified from "./pages/EmailVerified";
import PasswordRecovery from "./pages/PasswordRecovery";
import ResetPassword from "./pages/ResetPassword";
import HomePage from "./pages/HomePage"; // Nueva página de inicio
import Zones from "./pages/Zones";
import { CardProvider } from "./contexts/CardContext";
import ChangePassword from "./pages/ChangePassword";
import AboutUs from "./pages/AboutUs";

const queryClient = new QueryClient();

// Exportar users a window para acceso simulado
// Evitar `any` para respetar la regla de lint; hacemos un casteo seguro a un tipo mínimo.
(window as unknown as { users?: typeof users }).users = users;

// Componente para manejar la lógica de la ruta raíz
const RootRouteElement = () => {
  const { isAuthenticated, isLoading, emailVerified, user } = useAuth(); // Asume que useAuth provee isLoading
  const { selectedZone, loading: zoneLoading } = useZone();

  if (isLoading || zoneLoading) {
    return <div className="flex justify-center items-center min-h-screen">Cargando...</div>;
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!emailVerified) return <Navigate to="/verify-email" replace />;

  const profileComplete = Boolean(
    user?.firstname &&
    user?.lastname &&
    user?.document_type &&
    user?.document_number &&
    user?.phone_number
  );

  if (!profileComplete) return <Navigate to="/profile" replace />;
  if (!selectedZone) return <Navigate to="/zones" replace />;

  return <HomePage />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        {/* ZoneProvider debe envolver AuthProvider porque Auth usa useZone */}
        <ZoneProvider>
          <AuthProvider>
            <CardProvider>
              <SidebarProvider>
              <Routes>
                {/* /zones requiere usuario autenticado y VERIFICADO */}
                <Route element={<ProtectedRoute requiresVerification={true} />}>
                  <Route path="/zones" element={<Zones />} />
                </Route>
                <Route path="/" element={<RootRouteElement />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/recovery" element={<PasswordRecovery />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/email-verified" element={<EmailVerified />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route 
                  path="/storage/*" 
                  element={null}  // Esto evita que React Router maneje estas rutas
                />
                
                {/* Rutas protegidas */}
                <Route element={<ProtectedRoute requiresVerification={true} />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/change-password" element={<ChangePassword />} />
                </Route>
                {/* Ruta 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              </SidebarProvider>
            </CardProvider>
          </AuthProvider>
        </ZoneProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;