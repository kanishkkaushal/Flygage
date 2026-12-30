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
          className={`font-display font-bold text-[#0d1b2a] dark:text-[#edf2f7] leading-none tabular tracking-tight ${
            compact ? "text-xl" : "text-2xl"
          }`}
        >
          {fromCode}
        </p>
        {fromCity && (
          <p className="text-[11px] text-[#4d6075] dark:text-[#8da2b8] mt-1 truncate max-w-[96px]">
            {fromCity}
          </p>
        )}
      </div>

      <div className="flex-1 flex items-center gap-1.5 min-w-[48px] px-1">
        <span className="w-1.5 h-1.5 rounded-full border border-[#1e3a5f] dark:border-[#38bdf8] shrink-0" />
        <span className="h-px flex-1 border-t border-dashed border-[#b6c3d2] dark:border-[#2d445f]" />
        <Plane className="w-3.5 h-3.5 text-[#0ea5e9] dark:text-[#38bdf8] rotate-45 shrink-0" />
        <span className="h-px flex-1 border-t border-dashed border-[#b6c3d2] dark:border-[#2d445f]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#1e3a5f] dark:bg-[#38bdf8] shrink-0" />
      </div>

      <div className="min-w-0 text-right">
        <p
          className={`font-display font-bold text-[#0d1b2a] dark:text-[#edf2f7] leading-none tabular tracking-tight ${
            compact ? "text-xl" : "text-2xl"
          }`}
        >
          {toCode}
        </p>
        {toCity && (
          <p className="text-[11px] text-[#4d6075] dark:text-[#8da2b8] mt-1 truncate max-w-[96px] ml-auto">
            {toCity}
          </p>
        )}
      </div>
    </div>
  );
}
