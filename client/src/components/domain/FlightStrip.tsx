import React from "react";
import { Plane } from "lucide-react";
import { extractAirportCode, extractCityName } from "../../lib/utils";

interface FlightStripProps {
  origin: string;
  destination: string;
  compact?: boolean;
}

export function FlightStrip({ origin, destination, compact = false }: FlightStripProps) {
  const fromCode = extractAirportCode(origin);
  const toCode = extractAirportCode(destination);
  const fromCity = extractCityName(origin);
  const toCity = extractCityName(destination);

  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0">
        <p
          className={`font-display font-bold text-[#101D35] dark:text-[#F8F5ED] leading-none tabular tracking-tight ${
            compact ? "text-xl" : "text-2xl"
          }`}
        >
          {fromCode}
        </p>
        {fromCity && (
          <p className="text-[11px] text-[#4D5E73] dark:text-[#9EB0C7] mt-1 truncate max-w-[96px]">
            {fromCity}
          </p>
        )}
      </div>

      <div className="flex-1 flex items-center gap-1.5 min-w-[48px] px-1">
        <span className="w-1.5 h-1.5 rounded-full border border-[#263D5B] dark:border-[#D6B77A] shrink-0" />
        <span className="h-px flex-1 border-t border-dashed border-[#C9C1B1] dark:border-[#2D4463]" />
        <Plane className="w-3.5 h-3.5 text-[#C5A059] dark:text-[#D6B77A] rotate-45 shrink-0" />
        <span className="h-px flex-1 border-t border-dashed border-[#C9C1B1] dark:border-[#2D4463]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#101D35] dark:bg-[#D6B77A] shrink-0" />
      </div>

      <div className="min-w-0 text-right">
        <p
          className={`font-display font-bold text-[#101D35] dark:text-[#F8F5ED] leading-none tabular tracking-tight ${
            compact ? "text-xl" : "text-2xl"
          }`}
        >
          {toCode}
        </p>
        {toCity && (
          <p className="text-[11px] text-[#4D5E73] dark:text-[#9EB0C7] mt-1 truncate max-w-[96px] ml-auto">
            {toCity}
          </p>
        )}
      </div>
    </div>
  );
}
