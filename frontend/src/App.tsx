import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import CustomerDashboard from "./pages/Customer";
import RestaurantDashboard from "./pages/Restaurant";
import RiderDashboard from "./pages/Rider";
import AdminDashboard from "./pages/Admin";
import NotFound from "./pages/NotFound";
import PendingApprovals from "./pages/PendingApprovals"; 

const queryClient = new QueryClient();

const App = () => {
  // --- USER STATE ---
  // Initialize user from localStorage synchronously to prevent race condition
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (err) {
      console.error('Error loading user from localStorage:', err);
      return null;
    }
  });
  
  const [isLoading, setIsLoading] = useState(true);

  // Verify token is still valid on app start
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
        
        if (storedUser && token) {
          // Token exists, verify it's still valid by making a test request
          // For now, just set the user - we'll verify on first API call
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } else {
          // No token or user, clear everything
          setUser(null);
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          localStorage.removeItem("adminToken");
        }
      } catch (err) {
        console.error('Error verifying auth:', err);
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("adminToken");
      } finally {
        setIsLoading(false);
      }
    };

    verifyAuth();
  }, []);

  // Login function (called from Auth page)
  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  // Logout function
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
  };

  // --- PROTECTED ROUTE ---
  const ProtectedRoute = ({ children, allowedRole }) => {
    // Show loading state while checking auth
    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      );
    }
    
    // Check if user exists
    if (!user) return <Navigate to="/auth" replace />;
    
    // Check if user has the required role
    if (allowedRole && user.role !== allowedRole) return <Navigate to="/" replace />;
    
    return <>{children}</>;
  };

  // --- NAVBAR ---
  const Navbar = () => {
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
          <span className="text-sm text-gray-600 font-medium hidden md:block">{user.name}</span>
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

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Navbar />
          <Routes>
            {/* PUBLIC ROUTES */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth login={login} />} />

            {/* PROTECTED ROUTES */}
            <Route 
              path="/restaurants" 
              element={
                <ProtectedRoute allowedRole="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/restaurant-dashboard" 
              element={
                <ProtectedRoute allowedRole="restaurant">
                  <RestaurantDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/rider-dashboard" 
              element={
                <ProtectedRoute allowedRole="rider">
                  <RiderDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin-dashboard" 
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/pending-approvals" 
              element={
                <ProtectedRoute allowedRole="admin">
                  <PendingApprovals />
                </ProtectedRoute>
              } 
            />

            {/* CATCH-ALL */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
