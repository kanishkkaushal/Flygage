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
      <span className="font-mono text-[11px] text-[#7c8ea3] dark:text-[#566b82] uppercase tracking-wider">
        New
      </span>
    );
  }
  return (
    <div className="inline-flex items-center gap-1 tabular">
      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
      <span className="text-xs font-medium text-[#0d1b2a] dark:text-[#edf2f7]">
        {formatRating(r)}
      </span>
      {count !== undefined && (
        <span className="text-[11px] font-mono text-[#4d6075] dark:text-[#8da2b8]">
          ({count})
        </span>
      )}
    </div>
  );
}
