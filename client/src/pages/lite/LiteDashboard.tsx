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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DACB] dark:border-[#1F304D]">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <RoleBadge role="lite" />
            <span className="font-display text-[11px] font-medium uppercase tracking-[0.12em] text-[#4D5E73] dark:text-[#9EB0C7]">
              Supply Console
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101D35] dark:text-[#F8F5ED]">
            Welcome back, {user?.fullName.split(" ")[0]}
          </h1>
        </div>
        <Link
          to="/lite/create-listing"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#263D5B] text-[#F8F5ED] font-display font-semibold text-sm px-5 rounded-[4px] hover:bg-[#1E324D] dark:bg-[#3A608F] dark:hover:bg-[#4972A5] transition-colors shrink-0"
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
          <h2 className="font-display text-lg font-semibold text-[#101D35] dark:text-[#F8F5ED]">
            My listings
          </h2>
          <Link
            to="/lite/listings"
            className="m-link m-link--quiet text-xs font-mono uppercase tracking-wider text-[#263D5B] dark:text-[#D6B77A] inline-flex items-center gap-1"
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
                className="inline-flex items-center gap-2 min-h-[42px] bg-[#263D5B] dark:bg-[#D6B77A] text-white dark:text-[#0A1324] text-sm font-medium px-5 rounded-[5px] hover:bg-[#1E324D] dark:hover:bg-[#D6B77A] transition-colors"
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
                  className="bg-white dark:bg-[#101D35] rounded-md border border-[#E2DACB] dark:border-[#1F304D] overflow-hidden flex flex-col justify-between"
                >
                  <div className="px-5 py-3 border-b border-[#EFEADE] dark:border-[#1A2B45] bg-[#FBF9F4] dark:bg-[#0D182C] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#263D5B] dark:text-[#D6B77A] tabular">
                        {listing.flightNumber}
                      </span>
                      <span className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] truncate">
                        {listing.airline}
                      </span>
                      {listing.isDemo && <DemoTag />}
                    </div>
                    <StatusBadge status={listing.status} />
                  </div>

                  <div className="p-5 space-y-4">
                    <FlightStrip origin={listing.origin} destination={listing.destination} compact />
                    <p className="font-mono text-[11px] text-[#4D5E73] dark:text-[#9EB0C7] tabular">
                      {formatDate(listing.departureDate)} · {formatTime(listing.departureTime)}
                    </p>
                    <div className="flex items-baseline justify-between pt-3 border-t border-[#EFEADE] dark:border-[#1A2B45] tabular">
                      <span className="text-xs text-[#4D5E73] dark:text-[#9EB0C7]">
                        <strong className="font-mono text-[#101D35] dark:text-[#F8F5ED]">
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
                      className="block text-center min-h-[38px] leading-[38px] text-xs font-medium rounded-[4px] border border-[#D6CEBF] dark:border-[#243958] text-[#101D35] dark:text-[#F8F5ED] hover:border-[#263D5B] dark:hover:border-sky-400/60 transition-colors"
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
          <h2 className="font-display text-lg font-semibold text-[#101D35] dark:text-[#F8F5ED] mb-4">
            Recent activity
          </h2>
          <div className="bg-white dark:bg-[#101D35] rounded-md border border-[#E2DACB] dark:border-[#1F304D] divide-y divide-[#EFEADE] dark:divide-[#1A2B45]">
            {sellerBookings.slice(0, 5).map((item) => (
              <div
                key={item.booking.id}
                className="flex items-center justify-between gap-4 px-5 py-4 tabular"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#101D35] dark:text-[#F8F5ED] truncate">
                    {item.buyer?.fullName || "HEAVY passenger"}
                  </p>
                  <p className="font-mono text-xs text-[#4D5E73] dark:text-[#9EB0C7] mt-0.5">
                    {item.booking.requestedCapacityKg} kg · {formatCurrency(item.booking.totalAmount)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={item.booking.status} />
                  <Link
                    to={`/bookings/${item.booking.id}`}
                    className="m-link m-link--quiet text-xs font-medium text-[#263D5B] dark:text-[#D6B77A]"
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
