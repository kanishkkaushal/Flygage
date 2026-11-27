import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Pages
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import LiteDashboard from "./pages/lite/LiteDashboard";
import CreateListingPage from "./pages/lite/CreateListingPage";
import MyListingsPage from "./pages/lite/MyListingsPage";
import LiteBookingsPage from "./pages/lite/LiteBookingsPage";
import HeavyDashboard from "./pages/heavy/HeavyDashboard";
import SearchPage from "./pages/heavy/SearchPage";
import HeavyBookingsPage from "./pages/heavy/HeavyBookingsPage";
import ListingDetailPage from "./pages/ListingDetailPage";
import BookingDetailPage from "./pages/BookingDetailPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProfilePage from "./pages/ProfilePage";
import AdminDashboard from "./pages/AdminDashboard";
import SafetyPage from "./pages/SafetyPage";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" /></div>;
  if (!user || user.role !== "admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RoleRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "lite") return <Navigate to="/lite/dashboard" replace />;
  if (user.role === "heavy") return <Navigate to="/heavy/dashboard" replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  return <Navigate to="/" replace />;
}

function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Navbar />
      <main className="flex-1 bg-slate-50 dark:bg-slate-950">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/safety" element={<SafetyPage />} />
          <Route path="/dashboard" element={<RoleRedirect />} />

          {/* Listings (public) */}
          <Route path="/listings/:id" element={<ListingDetailPage />} />

          {/* Auth required */}
          <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/bookings/:id" element={<RequireAuth><BookingDetailPage /></RequireAuth>} />

          {/* LITE routes */}
          <Route path="/lite/dashboard" element={<RequireAuth><LiteDashboard /></RequireAuth>} />
          <Route path="/lite/create-listing" element={<RequireAuth><CreateListingPage /></RequireAuth>} />
          <Route path="/lite/listings" element={<RequireAuth><MyListingsPage /></RequireAuth>} />
          <Route path="/lite/bookings" element={<RequireAuth><LiteBookingsPage /></RequireAuth>} />

          {/* HEAVY routes */}
          <Route path="/heavy/dashboard" element={<RequireAuth><HeavyDashboard /></RequireAuth>} />
          <Route path="/heavy/search" element={<RequireAuth><SearchPage /></RequireAuth>} />
          <Route path="/heavy/bookings" element={<RequireAuth><HeavyBookingsPage /></RequireAuth>} />

          {/* Admin */}
          <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />

          {/* 404 */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center min-h-96 text-center px-4">
              <h1 className="text-6xl font-bold text-[#1e3a5f] mb-4">404</h1>
              <p className="text-slate-600 mb-6">Page not found.</p>
              <a href="/" className="bg-[#1e3a5f] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#1a3356] transition-colors">Go Home</a>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Layout />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
