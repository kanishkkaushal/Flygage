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
    <article className="group bg-white dark:bg-[#101D35] rounded-md border border-[#E2DACB] dark:border-[#1F304D] overflow-hidden transition-colors hover:border-[#263D5B]/50 dark:hover:border-[#D6B77A]/50">
      <div className="px-5 py-3 border-b border-[#EFEADE] dark:border-[#1A2B45] flex items-center justify-between gap-2 bg-[#FBF9F4] dark:bg-[#0D182C]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-semibold text-[#263D5B] dark:text-[#D6B77A] tabular">
            {listing.flightNumber}
          </span>
          <span className="text-[#C9C1B1] dark:text-[#2D4463]">/</span>
          <span className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] truncate">
            {listing.airline}
          </span>
          {listing.isDemo && <DemoTag />}
        </div>
        <StatusBadge status={listing.status} />
      </div>

      <div className="px-5 pt-5 pb-4">
        <FlightStrip origin={listing.origin} destination={listing.destination} compact />
        <p className="font-mono text-[11px] text-[#4D5E73] dark:text-[#9EB0C7] mt-3 tabular uppercase tracking-wider">
          Departs {formatDate(listing.departureDate)}
        </p>
      </div>

      <div className="ticket-notch px-5">
        <div className="ticket-divider" />
      </div>

      <div className="px-5 py-4 grid grid-cols-3 gap-3 tabular">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
            Capacity
          </p>
          <p className="font-display text-lg font-semibold text-[#263D5B] dark:text-[#A9C4E2] mt-0.5">
            {remaining.toFixed(0)} <span className="text-xs font-mono font-normal">kg</span>
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
            Rate
          </p>
          <p className="font-display text-lg font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
            {formatCurrency(listing.pricePerKg)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
            Max Value
          </p>
          <p className="font-display text-lg font-semibold text-[#8A6A2F] dark:text-[#D6B77A] mt-0.5">
            {formatCurrency(totalPrice)}
          </p>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-[#EFEADE] dark:border-[#1A2B45] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name={liteUser.fullName} image={liteUser.profileImage} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#101D35] dark:text-[#F8F5ED] truncate">
              {liteUser.fullName.split(" ")[0]}
            </p>
            <RatingStars rating={liteUser.rating} count={liteUser.ratingCount} />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/listings/${listing.id}`}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-[4px] border border-[#D6CEBF] dark:border-[#243958] text-xs font-medium text-[#101D35] dark:text-[#F8F5ED] hover:border-[#263D5B] dark:hover:border-[#D6B77A] transition-colors"
          >
            Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          {onRequest && listing.status === "active" && remaining > 0 && (
            <button
              onClick={onRequest}
              className="min-h-[36px] px-3.5 rounded-[4px] bg-[#D6B77A] text-[#101D35] text-xs font-display font-semibold hover:bg-[#DEC48E] transition-colors"
            >
              Request
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
