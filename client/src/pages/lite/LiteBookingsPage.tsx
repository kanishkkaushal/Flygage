import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, CheckCircle, XCircle, MessageSquare } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { formatCurrency, formatDate } from "../../lib/utils";
import { StatusBadge, EmptyState, Skeleton, Avatar, RatingStars, ConfirmDialog } from "../../components/ui";

export default function LiteBookingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ id: number; action: "accepted" | "rejected" | "completed" } | null>(null);

  const load = async () => {
    try {
      const { bookings } = await api.get<{ bookings: any[] }>("/bookings");
      setBookings(bookings.filter((b: any) => b.booking.sellerId === user?.id));
    } catch {
      toast({ title: "Failed to load requests", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: "accepted" | "rejected" | "completed") => {
    setActionLoading(id);
    try {
      const { booking } = await api.patch<{ booking: any }>(`/bookings/${id}/status`, { status });
      setBookings((prev) => prev.map((b) => b.booking.id === id ? { ...b, booking } : b));
      toast({ title: `Request ${status}`, variant: "success" });
    } catch (err: any) {
      toast({ title: "Action failed", description: err.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
      setConfirmAction(null);
    }
  };

  const pending = bookings.filter((b) => b.booking.status === "pending");
  const others = bookings.filter((b) => b.booking.status !== "pending");

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Booking Requests</h1>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">HEAVY users who have requested your listed capacity</p>

      {bookings.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No booking requests yet"
          description="When HEAVY users request your listed capacity, their requests will appear here."
        />
      ) : (
        <>
          {pending.length > 0 && (
            <div className="mb-8">
              <h2 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                Pending Requests ({pending.length})
              </h2>
              <div className="space-y-4">
                {pending.map((item) => (
                  <BookingCard key={item.booking.id} item={item} onAction={(action) => setConfirmAction({ id: item.booking.id, action })} loading={actionLoading === item.booking.id} />
                ))}
              </div>
            </div>
          )}

          {others.length > 0 && (
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-3">Previous Requests</h2>
              <div className="space-y-3">
                {others.map((item) => (
                  <BookingCard key={item.booking.id} item={item} onAction={(action) => setConfirmAction({ id: item.booking.id, action })} loading={actionLoading === item.booking.id} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction?.action === "accepted" ? "Accept Request?" : confirmAction?.action === "rejected" ? "Reject Request?" : "Mark as Completed?"}
        description={
          confirmAction?.action === "accepted"
            ? "This will accept the simulated booking request. The HEAVY user will be notified."
            : confirmAction?.action === "rejected"
            ? "This will reject the booking request. The HEAVY user will be notified."
            : "Mark this booking as completed. This action cannot be undone."
        }
        confirmLabel={confirmAction?.action === "accepted" ? "Accept" : confirmAction?.action === "rejected" ? "Reject" : "Complete"}
        confirmVariant={confirmAction?.action === "rejected" ? "danger" : "primary"}
        onConfirm={() => confirmAction && updateStatus(confirmAction.id, confirmAction.action)}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}

function BookingCard({ item, onAction, loading }: { item: any; onAction: (a: any) => void; loading: boolean }) {
  const { booking, listing, buyer } = item;
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={buyer?.fullName || "?"} image={buyer?.profileImage} />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white text-sm">{buyer?.fullName}</p>
            <RatingStars rating={buyer?.rating || 0} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <StatusBadge status={booking.status} />
            {booking.isDemo && <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded px-2 py-0.5">DEMO</span>}
            {booking.status === "accepted" && (
              <span className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded px-2 py-0.5 font-medium flex items-center gap-1">
                💬 WhatsApp & IG Connect Active
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Requesting <strong className="text-slate-900 dark:text-white">{booking.requestedCapacityKg} kg</strong> ·{" "}
            <strong className="text-slate-900 dark:text-white">{formatCurrency(booking.totalAmount)}</strong> total
            {" "}({formatCurrency(booking.pricePerKg)}/kg)
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {listing?.airline} {listing?.flightNumber} · {formatDate(listing?.departureDate)}
          </p>
          {booking.buyerNote && (
            <div className="mt-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-lg p-3 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
              <span>{booking.buyerNote}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 shrink-0">
          <Link to={`/bookings/${booking.id}`} className="text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors">
            Details
          </Link>
          {booking.status === "pending" && (
            <>
              <button
                onClick={() => onAction("rejected")}
                disabled={loading}
                className="flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-colors disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
              <button
                onClick={() => onAction("accepted")}
                disabled={loading}
                className="flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors disabled:opacity-50 shadow-sm"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Accept
              </button>
            </>
          )}
          {booking.status === "accepted" && (
            <button
              onClick={() => onAction("completed")}
              disabled={loading}
              className="text-xs font-semibold px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 shadow-sm"
            >
              Mark Complete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
