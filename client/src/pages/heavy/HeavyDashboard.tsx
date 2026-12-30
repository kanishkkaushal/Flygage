import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Package, TrendingDown, BookOpen, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { formatCurrency, formatDate } from "../../lib/utils";
import {
  StatCard,
  Skeleton,
  EmptyState,
  StatusBadge,
  RoleBadge,
  DemoTag,
  DemoBanner,
} from "../../components/ui";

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
      <div className="max-w-7xl mx-auto section-gutter py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto section-gutter py-10 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#d8e0ea] dark:border-[#1e3046]">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <RoleBadge role="heavy" />
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
              Demand Console
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            Welcome back, {user?.fullName.split(" ")[0]}
          </h1>
        </div>
        <Link
          to="/heavy/search"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] font-medium text-sm px-5 rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
          Search flights
        </Link>
      </div>

      {bookings.some((b) => b.booking.isDemo) && <DemoBanner />}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Bookings" value={activeBookings.length} icon={BookOpen} color="sky" />
        <StatCard label="Completed" value={completedBookings.length} icon={Package} color="green" />
        <StatCard label="Simulated Spent" value={formatCurrency(totalSpent)} icon={TrendingDown} color="amber" />
        <StatCard label="Total Requests" value={bookings.length} icon={Search} color="navy" />
      </div>

      {/* Navy flight search callout */}
      <section className="bg-[#0f2239] dark:bg-[#0e1b2c] border border-[#1e3046] rounded-md p-7 sm:p-9 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7dd3fc] mb-2">
            Exact flight match
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold mb-2">
            Find spare baggage allowance on your flight
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Match by airline, flight number, route, and departure date to compare available
            checked capacity side by side.
          </p>
        </div>
        <Link
          to="/heavy/search"
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-[5px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#08111d] font-medium text-sm transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
          Find capacity
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Active notice */}
      {activeBookings.length > 0 && (
        <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-700/50 rounded-md px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <p className="text-sm text-amber-900 dark:text-amber-200">
              <strong className="font-semibold">
                {activeBookings.length} active booking{activeBookings.length > 1 ? "s" : ""}
              </strong>{" "}
              ({activeBookings.filter((b) => b.booking.status === "pending").length} pending response)
            </p>
          </div>
          <Link
            to="/heavy/bookings"
            className="inline-flex items-center gap-1 text-sm font-medium text-amber-800 dark:text-amber-300 hover:underline shrink-0"
          >
            View bookings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Recent bookings */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            My bookings
          </h2>
          <Link
            to="/heavy/bookings"
            className="m-link m-link--quiet text-xs font-mono uppercase tracking-wider text-[#1e3a5f] dark:text-[#38bdf8] inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {bookings.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No bookings yet"
            description="Search for LITE passengers on your flight to find affordable extra baggage capacity."
            action={
              <Link
                to="/heavy/search"
                className="inline-flex items-center gap-2 min-h-[42px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium px-5 rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
              >
                <Search className="w-4 h-4" />
                Search flights
              </Link>
            }
          />
        ) : (
          <div className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] divide-y divide-[#e6ecf2] dark:divide-[#17283d]">
            {bookings.slice(0, 5).map((item) => (
              <div
                key={item.booking.id}
                className="px-5 py-4 flex items-center justify-between gap-4 tabular"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-[#1e3a5f] dark:text-[#38bdf8]">
                      {item.listing?.flightNumber}
                    </span>
                    <span className="text-sm font-medium text-[#0d1b2a] dark:text-[#edf2f7]">
                      {item.listing?.airline}
                    </span>
                    <StatusBadge status={item.booking.status} />
                    {item.booking.isDemo && <DemoTag />}
                  </div>
                  <p className="text-xs text-[#4d6075] dark:text-[#8da2b8]">
                    {item.listing?.origin} → {item.listing?.destination} · {formatDate(item.listing?.departureDate)}
                  </p>
                  <p className="font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8] mt-1">
                    {item.booking.requestedCapacityKg} kg · {formatCurrency(item.booking.totalAmount)}
                  </p>
                </div>
                <Link
                  to={`/bookings/${item.booking.id}`}
                  className="m-link m-link--quiet text-xs font-medium text-[#1e3a5f] dark:text-[#38bdf8] shrink-0"
                >
                  Open
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
