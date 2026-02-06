import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Login from "./pages/Login";
import Index from "./pages/Index";
import Events from "./pages/Events";
import Profile from "./pages/Profile";
import Participants from "./pages/Participants";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Accounts from "./pages/admin/Accounts";
import GiftCardManagement from "./pages/admin/GiftCardManagement";
import ShopManagement from "./pages/admin/ShopManagement";
import UserManagement from "./pages/admin/UserManagement";
import BackendMonitoring from "./pages/admin/BackendMonitoring";

const queryClient = new QueryClient();

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="/participants" element={<Navigate to="/admin/participants" replace />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/accounts" element={<Accounts />} />
      <Route path="/admin/profile" element={<Profile />} />
      <Route path="/admin/events" element={<Events />} />
      <Route path="/admin/participants" element={<Participants />} />
      <Route path="/admin/giftcards" element={<GiftCardManagement />} />
      <Route path="/admin/shop" element={<ShopManagement />} />
      <Route path="/admin/users" element={<UserManagement />} />
      <Route path="/admin/monitoring" element={<BackendMonitoring />} />

      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
