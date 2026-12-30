import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useMotion } from "./motion/useMotion";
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

function RouteLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-[#1e3a5f] dark:border-[#38bdf8] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <RouteLoader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <RouteLoader />;
  if (!user || user.role !== "admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RoleRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <RouteLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "lite") return <Navigate to="/lite/dashboard" replace />;
  if (user.role === "heavy") return <Navigate to="/heavy/dashboard" replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  return <Navigate to="/" replace />;
}

function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60svh] text-center px-6">
      <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#4d6075] dark:text-[#8da2b8] mb-3">
        Flight not found
      </p>
      <h1 className="font-display text-[clamp(4rem,10vw,7rem)] font-bold text-[#1e3a5f] dark:text-[#edf2f7] leading-none mb-4 tabular">
        404
      </h1>
      <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] max-w-sm mb-8">
        The route you requested does not exist on this manifest.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-[5px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
      >
        Return home
      </Link>
    </div>
  );
}

function Layout() {
  const location = useLocation();
  useMotion(location.pathname);

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] dark:bg-[#08111d] text-[#0d1b2a] dark:text-[#edf2f7]">
      <Navbar />
      <main className="flex-1">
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
          <Route path="*" element={<NotFoundPage />} />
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
