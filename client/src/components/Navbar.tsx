import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Bell, LogOut, User, Settings, ChevronDown, Plane,
  LayoutDashboard, List, Search, BookOpen, Shield, Sun, Moon
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useTheme } from "../contexts/ThemeContext";
import { getInitials } from "../lib/utils";
import { api } from "../lib/api";

export default function Navbar() {
  const { user, logout, switchRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const { unreadCount } = await api.get<{ unreadCount: number }>("/notifications");
        setUnreadCount(unreadCount);
      } catch {}
    };
    fetchUnread();

    const handleNotifUpdate = (e: Event) => {
      const custom = e as CustomEvent<{ count?: number }>;
      if (typeof custom.detail?.count === "number") {
        setUnreadCount(custom.detail.count);
      } else {
        fetchUnread();
      }
    };
    window.addEventListener("notifications-updated", handleNotifUpdate);

    const interval = setInterval(fetchUnread, 15000);
    return () => {
      clearInterval(interval);
      window.removeEventListener("notifications-updated", handleNotifUpdate);
    };
  }, [user, location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast({ title: "Logged out", description: "See you next time!" });
    navigate("/");
  };

  const handleSwitchRole = async (role: "lite" | "heavy") => {
    try {
      await switchRole(role);
      setMenuOpen(false);
      toast({ title: `Switched to ${role.toUpperCase()}`, variant: "success" });
      navigate(role === "lite" ? "/lite/dashboard" : "/heavy/dashboard");
    } catch (err: any) {
      toast({ title: "Failed to switch role", variant: "destructive" });
    }
  };

  const navLinks = user?.role === "lite"
    ? [
        { href: "/lite/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/lite/listings", label: "My Listings", icon: List },
        { href: "/lite/bookings", label: "Requests", icon: BookOpen },
      ]
    : user?.role === "heavy"
    ? [
        { href: "/heavy/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/heavy/search", label: "Find Capacity", icon: Search },
        { href: "/heavy/bookings", label: "My Bookings", icon: BookOpen },
      ]
    : user?.role === "admin"
    ? [
        { href: "/admin", label: "Admin Panel", icon: Shield },
      ]
    : [];

  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-[#1e3a5f] dark:bg-sky-500 rounded-lg flex items-center justify-center transition-colors">
              <Plane className="w-4 h-4 text-white transform -rotate-45" />
            </div>
            <span className="font-bold text-[#1e3a5f] dark:text-white text-lg tracking-tight">
              Flygage
            </span>
          </Link>

          {/* Desktop nav links */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  to={href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname.startsWith(href)
                      ? "bg-[#1e3a5f]/10 dark:bg-sky-500/20 text-[#1e3a5f] dark:text-sky-400"
                      : "text-slate-600 dark:text-slate-300 hover:text-[#1e3a5f] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 hover:text-[#1e3a5f] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5 text-amber-400 animate-spin-once" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600" />
              )}
            </button>

            {user ? (
              <>
                {/* Notifications */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-lg text-slate-600 hover:text-[#1e3a5f] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="w-7 h-7 bg-[#1e3a5f] dark:bg-sky-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {getInitials(user.fullName)}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-200 max-w-24 truncate">
                      {user.fullName.split(" ")[0]}
                    </span>
                    <span className={`hidden sm:block text-xs font-semibold px-1.5 py-0.5 rounded ${
                      user.role === "lite"
                        ? "bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300"
                        : user.role === "heavy"
                        ? "bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300"
                        : "bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300"
                    }`}>
                      {user.role.toUpperCase()}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-50">
                      <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.fullName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                      </div>

                      {user.role !== "admin" && (
                        <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                          <p className="text-xs text-slate-400 dark:text-slate-500 mb-1 font-medium uppercase tracking-wide">Switch Role</p>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleSwitchRole("lite")}
                              className={`flex-1 text-xs py-1.5 px-2 rounded-lg font-semibold transition-colors ${
                                user.role === "lite"
                                  ? "bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300"
                                  : "hover:bg-sky-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400"
                              }`}
                            >
                              LITE ✈️
                            </button>
                            <button
                              onClick={() => handleSwitchRole("heavy")}
                              className={`flex-1 text-xs py-1.5 px-2 rounded-lg font-semibold transition-colors ${
                                user.role === "heavy"
                                  ? "bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-300"
                                  : "hover:bg-orange-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400"
                              }`}
                            >
                              HEAVY 📦
                            </button>
                          </div>
                        </div>
                      )}

                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        My Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>

                {/* Mobile menu button */}
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Toggle mobile menu"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                  </svg>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#1e3a5f] dark:hover:text-white px-3 py-2 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-[#1e3a5f] dark:bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {user && mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              to={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname.startsWith(href)
                  ? "bg-[#1e3a5f]/10 dark:bg-sky-500/20 text-[#1e3a5f] dark:text-sky-400"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </div>
      )}

      {/* Click outside to close */}
      {menuOpen && (
        <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
      )}
    </nav>
  );
}
