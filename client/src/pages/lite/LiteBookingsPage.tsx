import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, CheckCircle, XCircle, MessageSquare } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { formatCurrency, formatDate } from "../../lib/utils";
import {
  StatusBadge,
  DemoTag,
  EmptyState,
  Skeleton,
  Avatar,
  RatingStars,
  ConfirmDialog,
} from "../../components/ui";

export default function LiteBookingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    id: number;
    action: "accepted" | "rejected" | "completed";
  } | null>(null);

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

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: "accepted" | "rejected" | "completed") => {
    setActionLoading(id);
    try {
      const { booking } = await api.patch<{ booking: any }>(`/bookings/${id}/status`, { status });
      setBookings((prev) => prev.map((b) => (b.booking.id === id ? { ...b, booking } : b)));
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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto section-gutter py-10 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto section-gutter py-10 space-y-7">
      <div className="pb-6 border-b border-[#E2DACB] dark:border-[#1F304D]">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4D5E73] dark:text-[#9EB0C7] mb-1.5">
          Incoming demand
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#101D35] dark:text-[#F8F5ED]">
          Booking requests
        </h1>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No booking requests yet"
          description="When HEAVY passengers request your listed capacity, their requests will appear here."
        />
      ) : (
        <>
          {pending.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-amber-800 dark:text-amber-400">
                Pending ({pending.length})
              </h2>
              <div className="space-y-3">
                {pending.map((item) => (
                  <RequestRow
                    key={item.booking.id}
                    item={item}
                    onAction={(action) => setConfirmAction({ id: item.booking.id, action })}
                    loading={actionLoading === item.booking.id}
                  />
                ))}
              </div>
            </section>
          )}

          {others.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
                Previous requests ({others.length})
              </h2>
              <div className="space-y-3">
                {others.map((item) => (
                  <RequestRow
                    key={item.booking.id}
                    item={item}
                    onAction={(action) => setConfirmAction({ id: item.booking.id, action })}
                    loading={actionLoading === item.booking.id}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction?.action === "accepted"
            ? "Accept request?"
            : confirmAction?.action === "rejected"
            ? "Reject request?"
            : "Mark as completed?"
        }
        description={
          confirmAction?.action === "accepted"
            ? "This accepts the simulated booking request and notifies the HEAVY passenger."
            : confirmAction?.action === "rejected"
            ? "This rejects the booking request and notifies the HEAVY passenger."
            : "Mark this booking as completed. This action cannot be undone."
        }
        confirmLabel={
          confirmAction?.action === "accepted"
            ? "Accept"
            : confirmAction?.action === "rejected"
            ? "Reject"
            : "Complete"
        }
        confirmVariant={confirmAction?.action === "rejected" ? "danger" : "primary"}
        onConfirm={() => confirmAction && updateStatus(confirmAction.id, confirmAction.action)}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}

function RequestRow({
  item,
  onAction,
  loading,
}: {
  item: any;
  onAction: (a: "accepted" | "rejected" | "completed") => void;
  loading: boolean;
}) {
  const { booking, listing, buyer } = item;
  return (
    <div className="bg-white dark:bg-[#101D35] rounded-md border border-[#E2DACB] dark:border-[#1F304D] p-5 flex flex-col sm:flex-row sm:items-start gap-4">
      <div className="flex items-center gap-3 shrink-0">
        <Avatar name={buyer?.fullName || "?"} image={buyer?.profileImage} size="md" />
        <div>
          <p className="font-medium text-[#101D35] dark:text-[#F8F5ED] text-sm">
            {buyer?.fullName}
          </p>
          <RatingStars rating={buyer?.rating || 0} />
        </div>
      </div>

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={booking.status} />
          {booking.isDemo && <DemoTag />}
          {booking.status === "accepted" && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Direct contact active
            </span>
          )}
        </div>
        <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] tabular">
          Requesting{" "}
          <strong className="font-mono text-[#101D35] dark:text-[#F8F5ED]">
            {booking.requestedCapacityKg} kg
          </strong>{" "}
          ·{" "}
          <strong className="font-mono text-[#101D35] dark:text-[#F8F5ED]">
            {formatCurrency(booking.totalAmount)}
          </strong>{" "}
          ({formatCurrency(booking.pricePerKg)}/kg)
        </p>
        <p className="font-mono text-[11px] text-[#7c8ea3] dark:text-[#566b82]">
          {listing?.airline} {listing?.flightNumber} · {formatDate(listing?.departureDate)}
        </p>
        {booking.buyerNote && (
          <div className="mt-2 bg-[#F8F5ED] dark:bg-[#0A1324] border border-[#EFEADE] dark:border-[#1A2B45] rounded-[4px] p-3 text-xs text-[#4D5E73] dark:text-[#9EB0C7] flex items-start gap-2">
            <MessageSquare className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#7c8ea3]" />
            <span>{booking.buyerNote}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 shrink-0">
        <Link
          to={`/bookings/${booking.id}`}
          className="min-h-[34px] inline-flex items-center text-xs font-medium px-3 rounded-[4px] border border-[#D6CEBF] dark:border-[#243958] text-[#101D35] dark:text-[#F8F5ED] hover:border-[#263D5B] transition-colors"
        >
          Details
        </Link>
        {booking.status === "pending" && (
          <>
            <button
              onClick={() => onAction("rejected")}
              disabled={loading}
              className="min-h-[34px] inline-flex items-center gap-1 text-xs font-medium px-3 rounded-[4px] border border-red-300/70 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50/60 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" /> Reject
            </button>
            <button
              onClick={() => onAction("accepted")}
              disabled={loading}
              className="min-h-[34px] inline-flex items-center gap-1 text-xs font-medium px-3 rounded-[4px] bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50"
            >
              <CheckCircle className="w-3.5 h-3.5" /> Accept
            </button>
          </>
        )}
        {booking.status === "accepted" && (
          <button
            onClick={() => onAction("completed")}
            disabled={loading}
            className="min-h-[34px] inline-flex items-center text-xs font-medium px-3 rounded-[4px] bg-[#263D5B] dark:bg-[#D6B77A] text-white dark:text-[#0A1324] hover:bg-[#1E324D] transition-colors disabled:opacity-50"
          >
            Mark complete
          </button>
        )}
      </div>
    </div>
  );
}
