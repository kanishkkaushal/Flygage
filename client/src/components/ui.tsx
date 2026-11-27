import React from "react";
import { Star, CheckCircle, Plane, Package } from "lucide-react";
import { getInitials, formatCurrency, formatDate, formatTime, formatRating, getRemainingCapacity } from "../lib/utils";
import { ListingWithUser, BookingStatus, ListingStatus } from "../types";
import { Link } from "react-router-dom";

// ── Status Badge ─────────────────────────────────────────────────────────────
export function StatusBadge({
  status,
  type = "booking",
}: {
  status: BookingStatus | ListingStatus;
  type?: "booking" | "listing";
}) {
  const configs: Record<string, { label: string; className: string }> = {
    pending: { label: "Pending", className: "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60" },
    accepted: { label: "Accepted", className: "bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800/60" },
    rejected: { label: "Rejected", className: "bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/60" },
    completed: { label: "Completed", className: "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60" },
    cancelled: { label: "Cancelled", className: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700" },
    active: { label: "Active", className: "bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800/60" },
    paused: { label: "Paused", className: "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60" },
    expired: { label: "Expired", className: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700" },
    deleted: { label: "Deleted", className: "bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/60" },
    fully_booked: { label: "Fully Booked", className: "bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60" },
  };

  const config = configs[status] || { label: status, className: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700" };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.className}`}>
      {config.label}
    </span>
  );
}

// ── Avatar ─────────────────────────────────────────────────────────────────
export function Avatar({ name, image, size = "md" }: { name: string; image?: string | null; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm", lg: "w-14 h-14 text-lg" };
  return (
    <div className={`${sizes[size]} rounded-full bg-[#1e3a5f] dark:bg-sky-600 text-white flex items-center justify-center font-bold shrink-0 overflow-hidden`}>
      {image ? (
        <img src={image} alt={name} className="w-full h-full object-cover" />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

// ── Rating Stars ──────────────────────────────────────────────────────────
export function RatingStars({ rating, count }: { rating: string | number; count?: number }) {
  const r = typeof rating === "string" ? parseFloat(rating) : rating;
  if (!r) return <span className="text-xs text-slate-400 dark:text-slate-500">New user</span>;
  return (
    <div className="flex items-center gap-1">
      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{formatRating(r)}</span>
      {count !== undefined && <span className="text-xs text-slate-400 dark:text-slate-500">({count})</span>}
    </div>
  );
}

// ── Skeleton Loader ───────────────────────────────────────────────────────
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded-lg ${className}`} />;
}

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-3/4" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-9 flex-1" />
        <Skeleton className="h-9 flex-1" />
      </div>
    </div>
  );
}

// ── Empty State ────────────────────────────────────────────────────────────
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed mb-6">{description}</p>
      {action}
    </div>
  );
}

// ── Demo Banner ────────────────────────────────────────────────────────────
export function DemoBanner() {
  return (
    <div className="demo-banner flex items-start gap-2">
      <span className="text-amber-600 font-bold shrink-0">⚠️ DEMO DATA</span>
      <span>
        This is simulated demo data for experimentation purposes only. No real baggage
        transfers are facilitated. All transactions shown are simulations.
      </span>
    </div>
  );
}

// ── Simulation Notice ─────────────────────────────────────────────────────
export function SimulationNotice() {
  return (
    <div className="sim-notice flex items-start gap-2">
      <span className="shrink-0 text-blue-600">🛡️</span>
      <div>
        <span className="font-semibold">Simulation Only:</span>{" "}
        This listing is for marketplace experimentation. Unused baggage allowances are not legally
        transferable between passengers without explicit airline approval. Never carry unidentified
        third-party luggage. Always verify airline policies and aviation regulations.
      </div>
    </div>
  );
}

// ── Listing Card ──────────────────────────────────────────────────────────
export function ListingCard({ item, onRequest }: { item: ListingWithUser; onRequest?: () => void }) {
  const { listing, liteUser } = item;
  const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
  const totalPrice = remaining > 0 ? parseFloat(listing.pricePerKg) * remaining : 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 hover:shadow-md transition-shadow animate-fade-in">
      {listing.isDemo && (
        <div className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-md px-2 py-1 mb-3 inline-block">
          DEMO DATA
        </div>
      )}

      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <Avatar name={liteUser.fullName} image={liteUser.profileImage} />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white text-sm">{liteUser.fullName.split(" ")[0]}</p>
            <RatingStars rating={liteUser.rating} count={liteUser.ratingCount} />
          </div>
        </div>
        <StatusBadge status={listing.status} type="listing" />
      </div>

      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
        <Plane className="w-4 h-4 text-[#0ea5e9] shrink-0" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">{listing.airline}</span>
        <span className="text-slate-400 dark:text-slate-600">·</span>
        <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded">{listing.flightNumber}</span>
      </div>

      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-3">
        <span className="font-medium text-slate-800 dark:text-slate-200">{listing.origin}</span>
        <span className="text-slate-300 dark:text-slate-600">→</span>
        <span className="font-medium text-slate-800 dark:text-slate-200">{listing.destination}</span>
        <span className="text-slate-400 dark:text-slate-500 ml-auto">{formatDate(listing.departureDate)}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 rounded-lg p-2.5 text-center">
          <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">Available</p>
          <p className="text-lg font-bold text-sky-700 dark:text-sky-300">{remaining.toFixed(0)}<span className="text-sm font-normal"> kg</span></p>
        </div>
        <div className="bg-green-50 dark:bg-green-950/40 border border-green-100 dark:border-green-900/40 rounded-lg p-2.5 text-center">
          <p className="text-xs text-green-600 dark:text-green-400 font-medium">Per kg</p>
          <p className="text-sm font-bold text-green-700 dark:text-green-300">{formatCurrency(listing.pricePerKg)}</p>
        </div>
        <div className="bg-[#1e3a5f]/5 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 text-center">
          <p className="text-xs text-[#1e3a5f]/70 dark:text-slate-400 font-medium">Max total</p>
          <p className="text-sm font-bold text-[#1e3a5f] dark:text-sky-300">{formatCurrency(totalPrice)}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Link
          to={`/listings/${listing.id}`}
          className="flex-1 text-center text-sm font-semibold py-2.5 px-4 rounded-lg border border-[#1e3a5f] dark:border-sky-500 text-[#1e3a5f] dark:text-sky-400 hover:bg-[#1e3a5f]/5 dark:hover:bg-sky-950/30 transition-colors"
        >
          View Details
        </Link>
        {onRequest && listing.status === "active" && remaining > 0 && (
          <button
            onClick={onRequest}
            className="flex-1 text-sm font-semibold py-2.5 px-4 rounded-lg bg-[#1e3a5f] dark:bg-sky-600 text-white hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors"
          >
            Send Request
          </button>
        )}
      </div>
    </div>
  );
}

// ── Confirm Dialog ─────────────────────────────────────────────────────────
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/60 backdrop-blur-sm">
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 my-auto animate-fade-in border border-slate-200 dark:border-slate-800">
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">{description}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white transition-colors shadow-sm ${
              confirmVariant === "danger"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[#1e3a5f] dark:bg-sky-600 hover:bg-[#1a3356] dark:hover:bg-sky-500"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────────────
export function StatCard({
  label,
  value,
  icon: Icon,
  color = "navy",
  subtext,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: "navy" | "sky" | "green" | "amber" | "purple";
  subtext?: string;
}) {
  const colorMap = {
    navy: "bg-[#1e3a5f]/10 dark:bg-sky-950/50 text-[#1e3a5f] dark:text-sky-400",
    sky: "bg-sky-100 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400",
    green: "bg-green-100 dark:bg-green-950/50 text-green-600 dark:text-green-400",
    amber: "bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400",
    purple: "bg-purple-100 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400",
  };
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          {subtext && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subtext}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
