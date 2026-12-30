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
import RoutesPage from "./pages/RoutesPage";
import CalculatorPage from "./pages/CalculatorPage";

function RouteLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-[#263D5B] dark:border-[#D6B77A] border-t-transparent rounded-full animate-spin" />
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
      <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6A2F] dark:text-[#D6B77A] mb-3">
        Flight not found
      </p>
      <h1 className="font-display text-[clamp(4rem,10vw,7rem)] font-bold text-[#101D35] dark:text-[#F8F5ED] leading-none mb-4 tabular">
        404
      </h1>
      <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] max-w-sm mb-8">
        The route you requested does not exist on this manifest.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-[4px] bg-[#101D35] dark:bg-[#D6B77A] text-[#F8F5ED] dark:text-[#101D35] text-sm font-display font-semibold hover:bg-[#1A2D4F] dark:hover:bg-[#DEC48E] transition-colors"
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
    <div className="flex flex-col min-h-screen bg-[#F8F5ED] dark:bg-[#0A1324] text-[#101D35] dark:text-[#F8F5ED]">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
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
