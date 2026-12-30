import React from "react";
import { Star } from "lucide-react";
import { formatRating } from "../../lib/utils";

export function RatingStars({
  rating,
  count,
}: {
  rating: string | number;
  count?: number;
}) {
  const r = typeof rating === "string" ? parseFloat(rating) : rating;
  if (!r) {
    return (
      <span className="font-mono text-[11px] text-[#7E8C9E] dark:text-[#6B7E96] uppercase tracking-wider">
        New
      </span>
    );
  }
  return (
    <div className="inline-flex items-center gap-1 tabular">
      <Star className="w-3.5 h-3.5 text-[#C5A059] fill-[#D6B77A]" />
      <span className="text-xs font-medium text-[#101D35] dark:text-[#F8F5ED]">
        {formatRating(r)}
      </span>
      {count !== undefined && (
        <span className="text-[11px] font-mono text-[#4D5E73] dark:text-[#9EB0C7]">
          ({count})
        </span>
      )}
    </div>
  );
}
