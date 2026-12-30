import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Bell,
  LogOut,
  User,
  ChevronDown,
  LayoutDashboard,
  List,
  Search,
  BookOpen,
  Shield,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useTheme } from "../contexts/ThemeContext";
import { getInitials } from "../lib/utils";
import { api } from "../lib/api";
import { Logo } from "./brand/Logo";
import { RoleBadge } from "./ui/Badge";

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
      } catch {
        // silent poll
      }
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
    setMenuOpen(false);
    await logout();
    toast({ title: "Signed out", description: "See you on your next flight." });
    navigate("/");
  };

  const handleSwitchRole = async (role: "lite" | "heavy") => {
    try {
      await switchRole(role);
      setMenuOpen(false);
      toast({ title: `Switched to ${role.toUpperCase()}`, variant: "success" });
      navigate(role === "lite" ? "/lite/dashboard" : "/heavy/dashboard");
    } catch {
      toast({ title: "Failed to switch role", variant: "destructive" });
    }
  };

  const navLinks =
    user?.role === "lite"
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
      ? [{ href: "/admin", label: "Admin", icon: Shield }]
      : [
          { href: "/#how-it-works", label: "How it works", icon: null },
          { href: "/routes", label: "Flights", icon: null },
          { href: "/calculator", label: "Calculator", icon: null },
          { href: "/safety", label: "Safety", icon: null },
        ];

  return (
    <header
      data-header
      className="sticky top-0 z-40 bg-[#F8F5ED]/94 dark:bg-[#0A1324]/94 backdrop-blur-md border-b border-[#E2DACB] dark:border-[#1F304D]"
    >
      <div className="max-w-7xl mx-auto section-gutter">
        <div className="flex items-center justify-between h-[72px] gap-4">
          {/* Official Flygage Logo */}
          <Link to="/" className="shrink-0 focus-visible:rounded-sm">
            <Logo size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {navLinks.map(({ href, label, icon: Icon }) => {
              const isHash = href.startsWith("/#");
              const isActive = !isHash && location.pathname.startsWith(href);
              const classes = `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] font-display text-[13px] font-medium tracking-[0.005em] transition-colors ${
                isActive
                  ? "text-[#101D35] dark:text-[#D6B77A] bg-[#101D35]/[0.06] dark:bg-[#D6B77A]/10"
                  : "text-[#4D5E73] dark:text-[#9EB0C7] hover:text-[#101D35] dark:hover:text-[#F8F5ED]"
              }`;
              return isHash ? (
                <a key={href} href={href} className={classes}>
                  {label}
                </a>
              ) : (
                <Link key={href} to={href} className={classes}>
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 inline-flex items-center justify-center rounded-[4px] text-[#4D5E73] hover:text-[#101D35] hover:bg-black/5 dark:text-[#9EB0C7] dark:hover:text-[#F8F5ED] dark:hover:bg-white/5 transition-colors"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              aria-label="Toggle color theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <>
                <Link
                  to="/notifications"
                  aria-label="Notifications"
                  className="relative w-9 h-9 inline-flex items-center justify-center rounded-[4px] text-[#4D5E73] hover:text-[#101D35] hover:bg-black/5 dark:text-[#9EB0C7] dark:hover:text-[#F8F5ED] dark:hover:bg-white/5 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 min-w-[14px] h-[14px] px-1 bg-[#D6B77A] text-[#101D35] text-[9px] font-mono font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="inline-flex items-center gap-2 pl-1.5 pr-2.5 h-9 rounded-[4px] border border-transparent hover:border-[#E2DACB] dark:hover:border-[#1F304D] hover:bg-white/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-[4px] bg-[#101D35] dark:bg-[#D6B77A] text-[#F8F5ED] dark:text-[#101D35] flex items-center justify-center font-display text-[11px] font-semibold">
                      {getInitials(user.fullName)}
                    </span>
                    <span className="hidden sm:block text-sm font-medium text-[#101D35] dark:text-[#F8F5ED] max-w-24 truncate">
                      {user.fullName.split(" ")[0]}
                    </span>
                    <span className="hidden sm:inline-flex">
                      <RoleBadge role={user.role} />
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#7E8C9E]" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-60 bg-white dark:bg-[#101D35] rounded-md shadow-xl border border-[#E2DACB] dark:border-[#1F304D] py-1.5 z-50 animate-fade-in">
                      <div className="px-3.5 py-2.5 border-b border-[#EFEADE] dark:border-[#1A2B45]">
                        <p className="font-display text-sm font-semibold text-[#101D35] dark:text-[#F8F5ED] truncate">
                          {user.fullName}
                        </p>
                        <p className="text-xs font-mono text-[#4D5E73] dark:text-[#9EB0C7] truncate mt-0.5">
                          {user.email}
                        </p>
                      </div>

                      {user.role !== "admin" && (
                        <div className="px-3.5 py-2.5 border-b border-[#EFEADE] dark:border-[#1A2B45]">
                          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7] mb-2">
                            Active role
                          </p>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSwitchRole("lite")}
                              className={`h-8 rounded-[4px] font-display text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
                                user.role === "lite"
                                  ? "bg-[#263D5B] text-[#F8F5ED] border-[#263D5B]"
                                  : "text-[#4D5E73] dark:text-[#9EB0C7] border-[#E2DACB] dark:border-[#1F304D] hover:border-[#263D5B]"
                              }`}
                            >
                              LITE
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSwitchRole("heavy")}
                              className={`h-8 rounded-[4px] font-display text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
                                user.role === "heavy"
                                  ? "bg-[#D6B77A] text-[#101D35] border-[#D6B77A]"
                                  : "text-[#4D5E73] dark:text-[#9EB0C7] border-[#E2DACB] dark:border-[#1F304D] hover:border-[#D6B77A]"
                              }`}
                            >
                              HEAVY
                            </button>
                          </div>
                        </div>
                      )}

                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#101D35] dark:text-[#F8F5ED] hover:bg-[#F8F5ED] dark:hover:bg-white/5 transition-colors"
                      >
                        <User className="w-4 h-4 text-[#4D5E73] dark:text-[#9EB0C7]" />
                        Profile
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-700 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="font-display text-[13px] font-medium text-[#4D5E73] dark:text-[#9EB0C7] hover:text-[#101D35] dark:hover:text-[#F8F5ED] px-3 py-2 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="m-btn inline-flex items-center h-9 px-4 rounded-[4px] bg-[#101D35] dark:bg-[#D6B77A] text-[#F8F5ED] dark:text-[#101D35] font-display text-[13px] font-semibold hover:bg-[#1A2D4F] dark:hover:bg-[#DEC48E] [--m-btn-ink:#F8F5ED] dark:[--m-btn-ink:#101D35]"
                >
                  <span className="m-btn__label" data-label="Get started">
                    Get started
                  </span>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-[4px] text-[#4D5E73] dark:text-[#9EB0C7] hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2DACB] dark:border-[#1F304D] bg-[#F8F5ED] dark:bg-[#0A1324] section-gutter py-3 space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isHash = href.startsWith("/#");
            return isHash ? (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-[4px] font-display text-sm font-medium text-[#101D35] dark:text-[#F8F5ED] hover:bg-black/5 dark:hover:bg-white/5"
              >
                {label}
              </a>
            ) : (
              <Link
                key={href}
                to={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-[4px] font-display text-sm font-medium ${
                  location.pathname.startsWith(href)
                    ? "bg-[#101D35]/[0.06] text-[#101D35] dark:bg-[#D6B77A]/12 dark:text-[#D6B77A]"
                    : "text-[#4D5E73] dark:text-[#9EB0C7]"
                }`}
              >
                {Icon && <Icon className="w-4 h-4" />}
                {label}
              </Link>
            );
          })}
        </div>
      )}

      {menuOpen && <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />}
    </header>
  );
}
