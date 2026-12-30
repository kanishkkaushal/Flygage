import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Pause, Play, Trash2, Eye, Package } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { Listing } from "../../types";
import { formatCurrency, formatDate, formatTime, getRemainingCapacity } from "../../lib/utils";
import {
  StatusBadge,
  DemoTag,
  EmptyState,
  Skeleton,
  ConfirmDialog,
  DemoBanner,
} from "../../components/ui";

export default function MyListingsPage() {
  const { toast } = useToast();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const load = async () => {
    try {
      const { listings } = await api.get<{ listings: Listing[] }>("/listings/my");
      setListings(listings);
    } catch {
      toast({ title: "Failed to load listings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (listing: Listing) => {
    const newStatus = listing.status === "active" ? "paused" : "active";
    setActionLoading(listing.id);
    try {
      const { listing: updated } = await api.patch<{ listing: Listing }>(`/listings/${listing.id}`, {
        status: newStatus,
      });
      setListings((prev) => prev.map((l) => (l.id === listing.id ? updated : l)));
      toast({ title: newStatus === "active" ? "Listing activated" : "Listing paused", variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to update listing", description: err.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  const deleteListing = async () => {
    if (!deleteId) return;
    setActionLoading(deleteId);
    try {
      await api.delete(`/listings/${deleteId}`);
      setListings((prev) => prev.filter((l) => l.id !== deleteId));
      toast({ title: "Listing deleted", variant: "success" });
    } catch (err: any) {
      toast({ title: "Cannot delete listing", description: err.message, variant: "destructive" });
    } finally {
      setDeleteId(null);
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto section-gutter py-10 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto section-gutter py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DACB] dark:border-[#1F304D]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4D5E73] dark:text-[#9EB0C7] mb-1.5">
            {listings.length} total
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#101D35] dark:text-[#F8F5ED]">
            My listings
          </h1>
        </div>
        <Link
          to="/lite/create-listing"
          className="inline-flex items-center justify-center gap-2 min-h-[42px] bg-[#263D5B] dark:bg-[#D6B77A] text-white dark:text-[#0A1324] text-sm font-medium px-5 rounded-[5px] hover:bg-[#1E324D] dark:hover:bg-[#D6B77A] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          New listing
        </Link>
      </div>

      {listings.some((l) => l.isDemo) && <DemoBanner />}

      {listings.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No listings yet"
          description="Create your first listing to offer spare baggage capacity to HEAVY passengers on the same flight."
          action={
            <Link
              to="/lite/create-listing"
              className="inline-flex items-center gap-2 min-h-[42px] bg-[#263D5B] dark:bg-[#D6B77A] text-white dark:text-[#0A1324] text-sm font-medium px-5 rounded-[5px] hover:bg-[#1E324D] dark:hover:bg-[#D6B77A] transition-colors"
            >
              <Plus className="w-4 h-4" /> Create listing
            </Link>
          }
        />
      ) : (
        <div className="bg-white dark:bg-[#101D35] border border-[#E2DACB] dark:border-[#1F304D] rounded-md divide-y divide-[#EFEADE] dark:divide-[#1A2B45]">
          {listings.map((listing) => {
            const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
            const isDeleted = listing.status === "deleted";
            return (
              <div
                key={listing.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                  isDeleted ? "opacity-50" : ""
                }`}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-[#263D5B] dark:text-[#D6B77A]">
                      {listing.flightNumber}
                    </span>
                    <span className="font-medium text-sm text-[#101D35] dark:text-[#F8F5ED]">
                      {listing.airline}
                    </span>
                    <StatusBadge status={listing.status} />
                    {listing.isDemo && <DemoTag />}
                    <span className="font-mono text-[11px] text-[#7c8ea3] ml-auto sm:ml-0">
                      #{listing.id}
                    </span>
                  </div>

                  <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] tabular">
                    {listing.origin} → {listing.destination} · {formatDate(listing.departureDate)} · {formatTime(listing.departureTime)}
                  </p>

                  <div className="flex flex-wrap gap-6 pt-1 tabular">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7c8ea3]">
                        Available
                      </p>
                      <p className="font-mono text-sm font-semibold text-[#101D35] dark:text-[#F8F5ED]">
                        {remaining.toFixed(0)} kg
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7c8ea3]">
                        Rate
                      </p>
                      <p className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(listing.pricePerKg)}/kg
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#7c8ea3]">
                        Max Value
                      </p>
                      <p className="font-mono text-sm font-semibold text-[#263D5B] dark:text-sky-300">
                        {formatCurrency(parseFloat(listing.pricePerKg) * remaining)}
                      </p>
                    </div>
                  </div>
                </div>

                {!isDeleted && (
                  <div className="flex sm:flex-col gap-1.5 shrink-0">
                    <Link
                      to={`/listings/${listing.id}`}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[34px] text-xs font-medium px-3 rounded-[4px] border border-[#D6CEBF] dark:border-[#243958] text-[#101D35] dark:text-[#F8F5ED] hover:border-[#263D5B] transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </Link>
                    <button
                      onClick={() => toggleStatus(listing)}
                      disabled={actionLoading === listing.id}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[34px] text-xs font-medium px-3 rounded-[4px] border border-[#D6CEBF] dark:border-[#243958] text-[#101D35] dark:text-[#F8F5ED] hover:border-[#263D5B] transition-colors disabled:opacity-50"
                    >
                      {listing.status === "active" ? (
                        <><Pause className="w-3.5 h-3.5" /> Pause</>
                      ) : (
                        <><Play className="w-3.5 h-3.5" /> Activate</>
                      )}
                    </button>
                    <button
                      onClick={() => setDeleteId(listing.id)}
                      disabled={actionLoading === listing.id}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[34px] text-xs font-medium px-3 rounded-[4px] border border-red-300/70 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50/60 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete listing?"
        description="Are you sure you want to delete this listing? Active requests on it will also be affected."
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={deleteListing}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
