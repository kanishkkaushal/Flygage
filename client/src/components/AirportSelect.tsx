import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, MapPin, Search, X } from "lucide-react";
import { INDIAN_AIRPORTS } from "../lib/utils";

interface AirportSelectProps {
  value: string;
  onChange: (value: string) => void;
  excludeValue?: string;
  placeholder?: string;
  error?: string;
}

export function AirportSelect({
  value,
  onChange,
  excludeValue,
  placeholder = "Search city or airport (e.g. Mumbai, DEL)",
  error,
}: AirportSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const available = INDIAN_AIRPORTS.filter((a) => a !== excludeValue);
  const filtered = query.trim()
    ? available.filter((a) => a.toLowerCase().includes(query.trim().toLowerCase()))
    : available;

  const handleSelect = (airport: string) => {
    onChange(airport);
    setOpen(false);
    setQuery("");
  };

  const showCustomCityOption =
    query.trim().length >= 2 &&
    !filtered.some((a) => a.toLowerCase() === query.trim().toLowerCase());

  return (
    <div ref={containerRef} className="relative">
      <div
        onClick={() => {
          setOpen(true);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className={`w-full px-3 py-2.5 bg-white dark:bg-slate-800 border rounded-lg text-base sm:text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors ${
          error
            ? "border-red-400 bg-red-50 dark:bg-red-950/30"
            : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600"
        } ${open ? "ring-2 ring-[#1e3a5f]/30 dark:ring-sky-500/30" : ""}`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
          <span
            className={`truncate ${
              value
                ? "text-slate-900 dark:text-white font-medium"
                : "text-slate-400 dark:text-slate-500"
            }`}
          >
            {value || placeholder}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
                setQuery("");
              }}
              className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear airport"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50">
            <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setOpen(false);
                  setQuery("");
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (filtered.length > 0) handleSelect(filtered[0]);
                  else if (showCustomCityOption) handleSelect(query.trim());
                }
              }}
              placeholder="Type city, IATA code (BOM), or airport..."
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none py-1"
            />
          </div>

          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.map((airport) => {
              const isSelected = airport === value;
              return (
                <button
                  key={airport}
                  type="button"
                  onClick={() => handleSelect(airport)}
                  className={`w-full text-left px-3 py-2 text-xs sm:text-sm transition-colors flex items-center gap-2 ${
                    isSelected
                      ? "bg-sky-50 dark:bg-sky-950/60 text-[#1e3a5f] dark:text-sky-300 font-semibold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70"
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{airport}</span>
                </button>
              );
            })}

            {showCustomCityOption && (
              <button
                type="button"
                onClick={() => handleSelect(query.trim())}
                className="w-full text-left px-3 py-2 text-xs sm:text-sm text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 font-medium border-t border-slate-100 dark:border-slate-700"
              >
                Use "{query.trim()}" (city / custom airport)
              </button>
            )}

            {filtered.length === 0 && !showCustomCityOption && (
              <p className="px-3 py-4 text-xs text-center text-slate-400 dark:text-slate-500">
                Type at least 2 characters to search or enter a city
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
