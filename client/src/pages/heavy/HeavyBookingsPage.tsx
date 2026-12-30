import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, XCircle, Package } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { formatCurrency, formatDate } from "../../lib/utils";
import { StatusBadge, DemoTag, EmptyState, Skeleton, ConfirmDialog } from "../../components/ui";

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

  useEffect(() => {
    load();
  }, [user?.id]);

  const cancelBooking = async () => {
    if (!cancelId) return;
    setActionLoading(cancelId);
    try {
      const { booking } = await api.patch<{ booking: any }>(`/bookings/${cancelId}/status`, {
        status: "cancelled",
      });
      setBookings((prev) => prev.map((b) => (b.booking.id === cancelId ? { ...b, booking } : b)));
      toast({ title: "Booking cancelled", variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to cancel", description: err.message, variant: "destructive" });
    } finally {
      setCancelId(null);
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto section-gutter py-10 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
    );
  }

  const active = bookings.filter((b) => ["pending", "accepted"].includes(b.booking.status));
  const history = bookings.filter((b) => !["pending", "accepted"].includes(b.booking.status));

  return (
    <div className="max-w-4xl mx-auto section-gutter py-10 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#d8e0ea] dark:border-[#1e3046]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8] mb-1.5">
            {bookings.length} total
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            My bookings
          </h1>
        </div>
        <Link
          to="/heavy/search"
          className="inline-flex items-center justify-center gap-2 min-h-[42px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium px-5 rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
          New search
        </Link>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No bookings yet"
          description="Search for LITE passengers on your flight to find affordable extra baggage capacity."
          action={
            <Link
              to="/heavy/search"
              className="inline-flex items-center gap-2 min-h-[42px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium px-5 rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
            >
              <Search className="w-4 h-4" /> Find capacity
            </Link>
          }
        />
      ) : (
        <>
          {active.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                Active ({active.length})
              </h2>
              <div className="space-y-3">
                {active.map((item) => (
                  <BookingItem
                    key={item.booking.id}
                    item={item}
                    onCancel={setCancelId}
                    loading={actionLoading === item.booking.id}
                  />
                ))}
              </div>
            </section>
          )}
          {history.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                History ({history.length})
              </h2>
              <div className="space-y-3">
                {history.map((item) => (
                  <BookingItem
                    key={item.booking.id}
                    item={item}
                    onCancel={setCancelId}
                    loading={actionLoading === item.booking.id}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        open={cancelId !== null}
        title="Cancel booking?"
        description="This cancels your booking request. This action cannot be undone."
        confirmLabel="Cancel booking"
        confirmVariant="danger"
        onConfirm={cancelBooking}
        onCancel={() => setCancelId(null)}
      />
    </div>
  );
}

function BookingItem({
  item,
  onCancel,
  loading,
}: {
  item: any;
  onCancel: (id: number) => void;
  loading: boolean;
}) {
  const { booking, listing } = item;
  return (
    <div className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] p-5 flex flex-col sm:flex-row sm:items-start gap-4">
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs font-semibold text-[#1e3a5f] dark:text-[#38bdf8]">
            {listing?.flightNumber}
          </span>
          <span className="font-medium text-sm text-[#0d1b2a] dark:text-[#edf2f7]">
            {listing?.airline}
          </span>
          <StatusBadge status={booking.status} />
          {booking.isDemo && <DemoTag />}
          {booking.status === "accepted" && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Direct contact active
            </span>
          )}
        </div>
        <p className="text-sm text-[#4d6075] dark:text-[#8da2b8]">
          {listing?.origin} → {listing?.destination} · {formatDate(listing?.departureDate)}
        </p>
        <div className="flex gap-6 pt-1 tabular">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7c8ea3]">
              Requested
            </p>
            <p className="font-mono text-sm font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
              {booking.requestedCapacityKg} kg
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7c8ea3]">
              Total (sim)
            </p>
            <p className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(booking.totalAmount)}
            </p>
          </div>
        </div>
        {booking.sellerNote && (
          <div className="mt-2 bg-[#f4f6f9] dark:bg-[#08111d] border border-[#e6ecf2] dark:border-[#17283d] rounded-[4px] p-3 text-xs text-[#4d6075] dark:text-[#8da2b8]">
            <strong className="text-[#0d1b2a] dark:text-[#edf2f7]">LITE note:</strong>{" "}
            {booking.sellerNote}
          </div>
        )}
      </div>

      <div className="flex gap-2 shrink-0">
        <Link
          to={`/bookings/${booking.id}`}
          className="min-h-[34px] inline-flex items-center text-xs font-medium px-3 rounded-[4px] border border-[#cbd5e1] dark:border-[#243852] text-[#0d1b2a] dark:text-[#edf2f7] hover:border-[#1e3a5f] transition-colors"
        >
          Details
        </Link>
        {booking.status === "pending" && (
          <button
            onClick={() => onCancel(booking.id)}
            disabled={loading}
            className="min-h-[34px] inline-flex items-center gap-1 text-xs font-medium px-3 rounded-[4px] border border-red-300/70 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50/60 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
          >
            <XCircle className="w-3.5 h-3.5" /> Cancel
          </button>
        )}
      </div>
    </div>
  );
}
