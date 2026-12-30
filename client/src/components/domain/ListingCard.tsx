import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { formatCurrency, formatDate, getRemainingCapacity } from "../../lib/utils";
import { ListingWithUser } from "../../types";
import { Avatar } from "../ui/Avatar";
import { StatusBadge, DemoTag } from "../ui/Badge";
import { RatingStars } from "../ui/RatingStars";
import { FlightStrip } from "./FlightStrip";

export function ListingCard({
  item,
  onRequest,
}: {
  item: ListingWithUser;
  onRequest?: () => void;
}) {
  const { listing, liteUser } = item;
  const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
  const totalPrice = remaining > 0 ? parseFloat(listing.pricePerKg) * remaining : 0;

  return (
    <article className="group bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] overflow-hidden transition-colors hover:border-[#1e3a5f]/50 dark:hover:border-sky-400/40">
      {/* Top stub: flight code + status */}
      <div className="px-5 py-3 border-b border-[#e6ecf2] dark:border-[#17283d] flex items-center justify-between gap-2 bg-[#f9fafc] dark:bg-[#0b1625]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-semibold text-[#1e3a5f] dark:text-[#38bdf8] tabular">
            {listing.flightNumber}
          </span>
          <span className="text-[#c5d0dd] dark:text-[#2a3f57]">/</span>
          <span className="text-xs text-[#4d6075] dark:text-[#8da2b8] truncate">
            {listing.airline}
          </span>
          {listing.isDemo && <DemoTag />}
        </div>
        <StatusBadge status={listing.status} />
      </div>

      {/* Route strip */}
      <div className="px-5 pt-5 pb-4">
        <FlightStrip origin={listing.origin} destination={listing.destination} compact />
        <p className="font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8] mt-3 tabular uppercase tracking-wider">
          Departs {formatDate(listing.departureDate)}
        </p>
      </div>

      {/* Perforated rule */}
      <div className="ticket-notch px-5">
        <div className="ticket-divider" />
      </div>

      {/* Capacity & price readout */}
      <div className="px-5 py-4 grid grid-cols-3 gap-3 tabular">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
            Spare
          </p>
          <p className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mt-0.5">
            {remaining.toFixed(0)} <span className="text-xs font-mono font-normal">kg</span>
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
            Rate
          </p>
          <p className="font-display text-lg font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
            {formatCurrency(listing.pricePerKg)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
            Max Value
          </p>
          <p className="font-display text-lg font-semibold text-[#1e3a5f] dark:text-sky-300 mt-0.5">
            {formatCurrency(totalPrice)}
          </p>
        </div>
      </div>

      {/* Passenger footer & actions */}
      <div className="px-5 py-3.5 border-t border-[#e6ecf2] dark:border-[#17283d] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name={liteUser.fullName} image={liteUser.profileImage} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0d1b2a] dark:text-[#edf2f7] truncate">
              {liteUser.fullName.split(" ")[0]}
            </p>
            <RatingStars rating={liteUser.rating} count={liteUser.ratingCount} />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/listings/${listing.id}`}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-[4px] border border-[#cbd5e1] dark:border-[#243852] text-xs font-medium text-[#0d1b2a] dark:text-[#edf2f7] hover:border-[#1e3a5f] dark:hover:border-sky-400/60 transition-colors"
          >
            Inspect
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          {onRequest && listing.status === "active" && remaining > 0 && (
            <button
              onClick={onRequest}
              className="min-h-[36px] px-3.5 rounded-[4px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-xs font-medium hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
            >
              Request
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
