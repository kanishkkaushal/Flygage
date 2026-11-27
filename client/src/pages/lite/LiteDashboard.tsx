import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Plus, Plane, TrendingUp, Package, CheckCircle, List, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { Listing, Booking } from "../../types";
import { formatCurrency, formatDate, formatTime, getRemainingCapacity } from "../../lib/utils";
import { StatusBadge, StatCard, Skeleton, EmptyState, DemoBanner, SimulationNotice } from "../../components/ui";

export default function LiteDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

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
  const pendingRequests = bookings.filter((b) => b.booking.status === "pending" && b.booking.sellerId === user?.id);
  const completedBookings = bookings.filter((b) => b.booking.status === "completed" && b.booking.sellerId === user?.id);
  const totalEarnings = completedBookings.reduce((sum, b) => sum + parseFloat(b.booking.totalAmount), 0);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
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
            Welcome back, {user?.fullName.split(" ")[0]}! ✈️
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Your LITE dashboard — manage your unused baggage listings
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="lite-badge">✈️ LITE</span>
          <Link
            to="/lite/create-listing"
            className="flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            List Your Unused Capacity
          </Link>
        </div>
      </div>

      {/* Sim notice */}
      <SimulationNotice />

      {/* Demo banner if any demo listings */}
      {listings.some((l) => l.isDemo) && <DemoBanner />}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Active Listings"
          value={activeListings.length}
          icon={List}
          color="sky"
        />
        <StatCard
          label="Pending Requests"
          value={pendingRequests.length}
          icon={Package}
          color="amber"
        />
        <StatCard
          label="Simulated Earnings"
          value={formatCurrency(totalEarnings)}
          icon={TrendingUp}
          color="green"
          subtext="Completed transactions"
        />
        <StatCard
          label="Completed"
          value={completedBookings.length}
          icon={CheckCircle}
          color="navy"
        />
      </div>

      {/* Quick actions */}
      {pendingRequests.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <p className="font-semibold text-amber-800 dark:text-amber-300">
                You have {pendingRequests.length} pending booking request{pendingRequests.length > 1 ? "s" : ""}
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400">Review and accept or reject requests from HEAVY users</p>
            </div>
          </div>
          <Link
            to="/lite/bookings"
            className="shrink-0 flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 transition-colors"
          >
            View Requests <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Listings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">My Listings</h2>
          <Link to="/lite/listings" className="text-sm text-[#1e3a5f] dark:text-sky-400 font-medium hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {listings.length === 0 ? (
          <EmptyState
            icon={Plane}
            title="No listings yet"
            description="Create your first listing to start offering your unused baggage capacity to HEAVY users on the same flight."
            action={
              <Link
                to="/lite/create-listing"
                className="inline-flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Create First Listing
              </Link>
            }
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.slice(0, 6).map((listing) => {
              const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
              return (
                <div key={listing.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 hover:shadow-md transition-shadow">
                  {listing.isDemo && (
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded px-2 py-0.5 mb-2 inline-block">DEMO</span>
                  )}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white text-sm">{listing.airline}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{listing.flightNumber}</p>
                    </div>
                    <StatusBadge status={listing.status} type="listing" />
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 mb-1">
                    <Plane className="w-3.5 h-3.5 text-sky-500" />
                    <span>{listing.origin} → {listing.destination}</span>
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">{formatDate(listing.departureDate)} · {formatTime(listing.departureTime)}</p>
                  <div className="flex items-center justify-between text-sm mb-4">
                    <span className="text-slate-600 dark:text-slate-400">{remaining.toFixed(0)} kg available</span>
                    <span className="font-semibold text-green-700 dark:text-green-400">{formatCurrency(listing.pricePerKg)}/kg</span>
                  </div>
                  <Link
                    to={`/lite/listings`}
                    className="block text-center text-sm font-medium py-2 px-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300"
                  >
                    Manage Listing
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent activity */}
      {bookings.filter((b) => b.booking.sellerId === user?.id).length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Recent Booking Activity</h2>
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            {bookings
              .filter((b) => b.booking.sellerId === user?.id)
              .slice(0, 5)
              .map((item, i, arr) => (
                <div key={item.booking.id} className={`flex items-center justify-between p-4 ${i < arr.length - 1 ? "border-b border-slate-100 dark:border-slate-800" : ""}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#1e3a5f]/10 dark:bg-sky-950/60 rounded-full flex items-center justify-center text-xs font-bold text-[#1e3a5f] dark:text-sky-400">
                      {item.buyer?.fullName?.[0] || "?"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{item.buyer?.fullName || "HEAVY User"}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        {item.booking.requestedCapacityKg} kg · {formatCurrency(item.booking.totalAmount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={item.booking.status} />
                    <Link to={`/bookings/${item.booking.id}`} className="text-xs text-[#1e3a5f] dark:text-sky-400 font-medium hover:underline">
                      View →
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
