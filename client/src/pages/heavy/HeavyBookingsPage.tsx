import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, XCircle, Package } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { formatCurrency, formatDate } from "../../lib/utils";
import { StatusBadge, EmptyState, Skeleton, ConfirmDialog } from "../../components/ui";

export default function HeavyBookingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const load = async () => {
    try {
      const { bookings } = await api.get<{ bookings: any[] }>("/bookings");
      setBookings(bookings.filter((b: any) => b.booking.buyerId === user?.id));
    } catch {
      toast({ title: "Failed to load bookings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user?.id]);

  const cancelBooking = async () => {
    if (!cancelId) return;
    setActionLoading(cancelId);
    try {
      const { booking } = await api.patch<{ booking: any }>(`/bookings/${cancelId}/status`, { status: "cancelled" });
      setBookings((prev) => prev.map((b) => b.booking.id === cancelId ? { ...b, booking } : b));
      toast({ title: "Booking cancelled", variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to cancel", description: err.message, variant: "destructive" });
    } finally {
      setCancelId(null);
      setActionLoading(null);
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
    </div>
  );

  const active = bookings.filter((b) => ["pending", "accepted"].includes(b.booking.status));
  const history = bookings.filter((b) => !["pending", "accepted"].includes(b.booking.status));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Bookings</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} total</p>
        </div>
        <Link to="/heavy/search" className="flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors text-sm shadow-sm">
          <Search className="w-4 h-4" /> New Search
        </Link>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No bookings yet"
          description="Search for LITE passengers on your flight to find and book affordable extra baggage space."
          action={
            <Link to="/heavy/search" className="inline-flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm">
              <Search className="w-4 h-4" /> Find Capacity
            </Link>
          }
        />
      ) : (
        <>
          {active.length > 0 && (
            <div className="mb-8">
              <h2 className="font-semibold text-slate-900 dark:text-white mb-3">Active Bookings</h2>
              <div className="space-y-4">
                {active.map((item) => <BookingItem key={item.booking.id} item={item} onCancel={setCancelId} loading={actionLoading === item.booking.id} />)}
              </div>
            </div>
          )}
          {history.length > 0 && (
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-3">History</h2>
              <div className="space-y-3">
                {history.map((item) => <BookingItem key={item.booking.id} item={item} onCancel={setCancelId} loading={actionLoading === item.booking.id} />)}
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={cancelId !== null}
        title="Cancel Booking?"
        description="This will cancel your booking request. This action cannot be undone."
        confirmLabel="Cancel Booking"
        confirmVariant="danger"
        onConfirm={cancelBooking}
        onCancel={() => setCancelId(null)}
      />
    </div>
  );
}

function BookingItem({ item, onCancel, loading }: { item: any; onCancel: (id: number) => void; loading: boolean }) {
  const { booking, listing } = item;
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="font-semibold text-sm text-slate-900 dark:text-white">
              {listing?.airline} {listing?.flightNumber}
            </span>
            <StatusBadge status={booking.status} />
            {booking.isDemo && <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded px-1.5 py-0.5">DEMO</span>}
            {booking.status === "accepted" && (
              <span className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded px-2 py-0.5 font-medium flex items-center gap-1">
                💬 WhatsApp & IG Connect Active
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">{listing?.origin} → {listing?.destination}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{formatDate(listing?.departureDate)}</p>
          <div className="flex gap-4 mt-2">
            <div>
              <p className="text-xs text-slate-400 dark:text-slate-500">Requested</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{booking.requestedCapacityKg} kg</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 dark:text-slate-500">Total (simulated)</p>
              <p className="text-sm font-semibold text-green-700 dark:text-green-400">{formatCurrency(booking.totalAmount)}</p>
            </div>
          </div>
          {booking.sellerNote && (
            <div className="mt-2 bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 rounded-lg p-2.5 text-xs text-sky-700 dark:text-sky-300">
              <strong>LITE response:</strong> {booking.sellerNote}
            </div>
          )}
        </div>

        <div className="flex gap-2 shrink-0">
          <Link to={`/bookings/${booking.id}`} className="text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors">
            Details
          </Link>
          {booking.status === "pending" && (
            <button
              onClick={() => onCancel(booking.id)}
              disabled={loading}
              className="flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-colors disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
