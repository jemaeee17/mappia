import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index"; 
import NotFound from "./pages/NotFound";

// --- MAPPIA IMPORTS ---
import { MappiaProvider, useMappia } from "./context/MockContext";
import Auth from "./pages/Auth";
import CustomerDashboard from "./pages/Customer";
import RestaurantDashboard from "./pages/Restaurant";
import RiderDashboard from "./pages/Rider";
import AdminDashboard from "./pages/Admin"; // Import Admin Page

const queryClient = new QueryClient();

// 1. SECURITY WRAPPER
const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: string }) => {
  const { user } = useMappia();
  
  // If not logged in, go to Auth page
  if (!user) return <Navigate to="/auth" replace />;
  
  // If logged in but wrong role, redirect to Landing (or you could show an Unauthorized page)
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

// 2. NAVIGATION BAR
const Navbar = () => {
  const { user, logout } = useMappia();
  if (!user) return null; 
  
  return (
    <nav className="bg-white border-b border-gray-200 p-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="font-extrabold text-[#FF6B35] text-2xl tracking-tighter">Mappia</span>
        <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500 uppercase tracking-wide hidden sm:block">
          {user.role} View
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600 font-medium hidden md:block">
          {user.name}
        </span>
        <button 
          onClick={logout} 
          className="text-sm font-bold text-red-500 hover:text-red-700 transition"
        >
          Log out
        </button>
      </div>
    </nav>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <MappiaProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Navbar />
          <Routes>
            {/* PUBLIC ROUTES */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />

            {/* PROTECTED ROUTES */}
            
            {/* Customer Flow */}
            <Route 
              path="/restaurants" 
              element={
                <ProtectedRoute allowedRole="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Restaurant Flow */}
            <Route 
              path="/restaurant-dashboard" 
              element={
                <ProtectedRoute allowedRole="restaurant">
                  <RestaurantDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Rider Flow */}
            <Route 
              path="/rider-dashboard" 
              element={
                <ProtectedRoute allowedRole="rider">
                  <RiderDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Admin Flow [ADDED] */}
            <Route 
              path="/admin-dashboard" 
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />

            {/* CATCH-ALL */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </MappiaProvider>
  </QueryClientProvider>
);

export default App;