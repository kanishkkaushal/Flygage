import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Plane, TrendingUp, Package, CheckCircle, List, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { Listing } from "../../types";
import { formatCurrency, formatDate, formatTime, getRemainingCapacity } from "../../lib/utils";
import {
  StatusBadge,
  RoleBadge,
  DemoTag,
  StatCard,
  Skeleton,
  EmptyState,
  DemoBanner,
  SimulationNotice,
  FlightStrip,
} from "../../components/ui";

export default function LiteDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [listData, bookData] = await Promise.all([
          api.get<{ listings: Listing[] }>("/listings/my"),
          api.get<{ bookings: any[] }>("/bookings"),
        ]);
        setListings(listData.listings);
        setBookings(bookData.bookings);
      } catch (err: any) {
        toast({ title: "Failed to load dashboard", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const activeListings = listings.filter((l) => l.status === "active");
  const sellerBookings = bookings.filter((b) => b.booking.sellerId === user?.id);
  const pendingRequests = sellerBookings.filter((b) => b.booking.status === "pending");
  const completedBookings = sellerBookings.filter((b) => b.booking.status === "completed");
  const totalEarnings = completedBookings.reduce((sum, b) => sum + parseFloat(b.booking.totalAmount), 0);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto section-gutter py-10 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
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
            <RoleBadge role="lite" />
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
              Supply Console
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            Welcome back, {user?.fullName.split(" ")[0]}
          </h1>
        </div>
        <Link
          to="/lite/create-listing"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] font-medium text-sm px-5 rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          New listing
        </Link>
      </div>

      <SimulationNotice />
      {listings.some((l) => l.isDemo) && <DemoBanner />}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Listings" value={activeListings.length} icon={List} color="sky" />
        <StatCard label="Pending Requests" value={pendingRequests.length} icon={Package} color="amber" />
        <StatCard
          label="Simulated Earnings"
          value={formatCurrency(totalEarnings)}
          icon={TrendingUp}
          color="green"
          subtext="Completed settlements"
        />
        <StatCard label="Completed" value={completedBookings.length} icon={CheckCircle} color="navy" />
      </div>

      {/* Pending alert */}
      {pendingRequests.length > 0 && (
        <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-700/50 rounded-md px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <p className="text-sm text-amber-900 dark:text-amber-200">
              <strong className="font-semibold">
                {pendingRequests.length} pending request{pendingRequests.length > 1 ? "s" : ""}
              </strong>{" "}
              awaiting your response from HEAVY passengers.
            </p>
          </div>
          <Link
            to="/lite/bookings"
            className="inline-flex items-center gap-1 text-sm font-medium text-amber-800 dark:text-amber-300 hover:underline shrink-0"
          >
            Review requests <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Listings */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            My listings
          </h2>
          <Link
            to="/lite/listings"
            className="m-link m-link--quiet text-xs font-mono uppercase tracking-wider text-[#1e3a5f] dark:text-[#38bdf8] inline-flex items-center gap-1"
          >
            Manage all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {listings.length === 0 ? (
          <EmptyState
            icon={Plane}
            title="No listings yet"
            description="Create your first listing to offer unused checked baggage capacity to HEAVY passengers on the same flight."
            action={
              <Link
                to="/lite/create-listing"
                className="inline-flex items-center gap-2 min-h-[42px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium px-5 rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create first listing
              </Link>
            }
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.slice(0, 6).map((listing) => {
              const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
              return (
                <article
                  key={listing.id}
                  className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] overflow-hidden flex flex-col justify-between"
                >
                  <div className="px-5 py-3 border-b border-[#e6ecf2] dark:border-[#17283d] bg-[#f9fafc] dark:bg-[#0b1625] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#1e3a5f] dark:text-[#38bdf8] tabular">
                        {listing.flightNumber}
                      </span>
                      <span className="text-xs text-[#4d6075] dark:text-[#8da2b8] truncate">
                        {listing.airline}
                      </span>
                      {listing.isDemo && <DemoTag />}
                    </div>
                    <StatusBadge status={listing.status} />
                  </div>

                  <div className="p-5 space-y-4">
                    <FlightStrip origin={listing.origin} destination={listing.destination} compact />
                    <p className="font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8] tabular">
                      {formatDate(listing.departureDate)} · {formatTime(listing.departureTime)}
                    </p>
                    <div className="flex items-baseline justify-between pt-3 border-t border-[#e6ecf2] dark:border-[#17283d] tabular">
                      <span className="text-xs text-[#4d6075] dark:text-[#8da2b8]">
                        <strong className="font-mono text-[#0d1b2a] dark:text-[#edf2f7]">
                          {remaining.toFixed(0)} kg
                        </strong>{" "}
                        open
                      </span>
                      <span className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(listing.pricePerKg)}/kg
                      </span>
                    </div>
                    <Link
                      to="/lite/listings"
                      className="block text-center min-h-[38px] leading-[38px] text-xs font-medium rounded-[4px] border border-[#cbd5e1] dark:border-[#243852] text-[#0d1b2a] dark:text-[#edf2f7] hover:border-[#1e3a5f] dark:hover:border-sky-400/60 transition-colors"
                    >
                      Manage listing
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent booking activity */}
      {sellerBookings.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mb-4">
            Recent activity
          </h2>
          <div className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] divide-y divide-[#e6ecf2] dark:divide-[#17283d]">
            {sellerBookings.slice(0, 5).map((item) => (
              <div
                key={item.booking.id}
                className="flex items-center justify-between gap-4 px-5 py-4 tabular"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0d1b2a] dark:text-[#edf2f7] truncate">
                    {item.buyer?.fullName || "HEAVY passenger"}
                  </p>
                  <p className="font-mono text-xs text-[#4d6075] dark:text-[#8da2b8] mt-0.5">
                    {item.booking.requestedCapacityKg} kg · {formatCurrency(item.booking.totalAmount)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={item.booking.status} />
                  <Link
                    to={`/bookings/${item.booking.id}`}
                    className="m-link m-link--quiet text-xs font-medium text-[#1e3a5f] dark:text-[#38bdf8]"
                  >
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
