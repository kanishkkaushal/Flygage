import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Pencil, Pause, Play, Trash2, Eye, Package } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { Listing } from "../../types";
import { formatCurrency, formatDate, formatTime, getRemainingCapacity } from "../../lib/utils";
import { StatusBadge, EmptyState, Skeleton, ConfirmDialog, DemoBanner } from "../../components/ui";

export default function MyListingsPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const load = async () => {
    try {
      const { listings } = await api.get<{ listings: Listing[] }>("/listings/my");
      setListings(listings);
    } catch (err: any) {
      toast({ title: "Failed to load listings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleStatus = async (listing: Listing) => {
    const newStatus = listing.status === "active" ? "paused" : "active";
    setActionLoading(listing.id);
    try {
      const { listing: updated } = await api.patch<{ listing: Listing }>(`/listings/${listing.id}`, { status: newStatus });
      setListings((prev) => prev.map((l) => l.id === listing.id ? updated : l));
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Listings</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{listings.length} listing{listings.length !== 1 ? "s" : ""} total</p>
        </div>
        <Link
          to="/lite/create-listing"
          className="flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          New Listing
        </Link>
      </div>

      {listings.some((l) => l.isDemo) && <DemoBanner />}

      {listings.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No listings yet"
          description="Create your first listing to offer your unused baggage capacity to HEAVY users on the same flight."
          action={
            <Link to="/lite/create-listing" className="inline-flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm">
              <Plus className="w-4 h-4" /> Create Listing
            </Link>
          }
        />
      ) : (
        <div className="mt-4 space-y-4">
          {listings.map((listing) => {
            const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
            const isDeleted = listing.status === "deleted";
            return (
              <div key={listing.id} className={`bg-white dark:bg-slate-900 rounded-xl border p-5 ${isDeleted ? "opacity-50 border-slate-200 dark:border-slate-800" : "border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow"}`}>
                {listing.isDemo && (
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded px-2 py-0.5 mb-2 inline-block">DEMO</span>
                )}
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900 dark:text-white">{listing.airline}</span>
                          <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">{listing.flightNumber}</span>
                          <StatusBadge status={listing.status} type="listing" />
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {listing.origin} → {listing.destination} · {formatDate(listing.departureDate)} · {formatTime(listing.departureTime)}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0">#{listing.id}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mt-3">
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Available</p>
                        <p className="text-sm font-semibold text-sky-700 dark:text-sky-300">{remaining.toFixed(0)} kg</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Price/kg</p>
                        <p className="text-sm font-semibold text-green-700 dark:text-green-400">{formatCurrency(listing.pricePerKg)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Total value</p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{formatCurrency(parseFloat(listing.pricePerKg) * remaining)}</p>
                      </div>
                    </div>

                    {listing.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic truncate">{listing.description}</p>
                    )}
                  </div>

                  {!isDeleted && (
                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <Link
                        to={`/listings/${listing.id}`}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      <button
                        onClick={() => toggleStatus(listing)}
                        disabled={actionLoading === listing.id}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-50"
                      >
                        {listing.status === "active" ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Activate</>}
                      </button>
                      <button
                        onClick={() => setDeleteId(listing.id)}
                        disabled={actionLoading === listing.id}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Listing?"
        description="Are you sure you want to delete this listing? Active booking requests on this listing will also be affected."
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={deleteListing}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
