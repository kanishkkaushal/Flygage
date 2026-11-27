import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Package, TrendingDown, BookOpen, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { formatCurrency, formatDate } from "../../lib/utils";
import { StatCard, Skeleton, EmptyState, StatusBadge, DemoBanner } from "../../components/ui";

export default function HeavyDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { bookings } = await api.get<{ bookings: any[] }>("/bookings");
        setBookings(bookings.filter((b: any) => b.booking.buyerId === user?.id));
      } catch {
        toast({ title: "Failed to load dashboard", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const activeBookings = bookings.filter((b) => ["pending", "accepted"].includes(b.booking.status));
  const completedBookings = bookings.filter((b) => b.booking.status === "completed");
  const totalSpent = completedBookings.reduce((sum, b) => sum + parseFloat(b.booking.totalAmount), 0);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 transition-colors">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.fullName.split(" ")[0]}! 📦
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Your HEAVY dashboard — find affordable extra baggage space</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="heavy-badge">📦 HEAVY</span>
          <Link
            to="/heavy/search"
            className="flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm"
          >
            <Search className="w-4 h-4" />
            Find Extra Capacity
          </Link>
        </div>
      </div>

      {bookings.some((b) => b.booking.isDemo) && <DemoBanner />}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Active Bookings" value={activeBookings.length} icon={BookOpen} color="sky" />
        <StatCard label="Completed" value={completedBookings.length} icon={Package} color="green" />
        <StatCard label="Simulated Spent" value={formatCurrency(totalSpent)} icon={TrendingDown} color="amber" />
        <StatCard label="Total Requests" value={bookings.length} icon={Search} color="navy" />
      </div>

      {/* Hero search CTA */}
      <div className="bg-gradient-to-r from-[#1e3a5f] to-[#0f2744] dark:from-slate-900 dark:to-slate-800 rounded-2xl p-8 text-white border border-slate-200/10 dark:border-slate-800 shadow-sm">
        <div className="max-w-2xl">
          <h2 className="text-xl font-bold mb-2">Find cheaper baggage space on your flight</h2>
          <p className="text-slate-300 dark:text-slate-300 text-sm mb-6">
            Search for LITE passengers on your flight who have unused baggage capacity. Save up to 60% compared to airline excess baggage fees.
          </p>
          <Link
            to="/heavy/search"
            className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-semibold px-6 py-3 rounded-xl transition-colors shadow-md"
          >
            <Search className="w-4 h-4" />
            Search for LITE Passengers
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Active bookings */}
      {activeBookings.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <p className="font-semibold text-amber-800 dark:text-amber-300">
                {activeBookings.length} active booking{activeBookings.length > 1 ? "s" : ""}
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400">
                {activeBookings.filter((b) => b.booking.status === "pending").length} pending response
              </p>
            </div>
          </div>
          <Link to="/heavy/bookings" className="text-sm font-semibold text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 flex items-center gap-1">
            View <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Recent bookings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">My Bookings</h2>
          <Link to="/heavy/bookings" className="text-sm text-[#1e3a5f] dark:text-sky-400 font-medium hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {bookings.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No bookings yet"
            description="Search for LITE passengers on your flight to find affordable extra baggage capacity."
            action={
              <Link to="/heavy/search" className="inline-flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm">
                <Search className="w-4 h-4" /> Search Now
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {bookings.slice(0, 5).map((item) => (
              <div key={item.booking.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">
                      {item.listing?.airline} {item.listing?.flightNumber}
                    </span>
                    <StatusBadge status={item.booking.status} />
                    {item.booking.isDemo && <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded px-1.5 py-0.5">DEMO</span>}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.listing?.origin} → {item.listing?.destination} · {formatDate(item.listing?.departureDate)}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    {item.booking.requestedCapacityKg} kg · {formatCurrency(item.booking.totalAmount)}
                  </p>
                </div>
                <Link to={`/bookings/${item.booking.id}`} className="text-sm font-medium text-[#1e3a5f] dark:text-sky-400 hover:underline shrink-0">
                  View →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
