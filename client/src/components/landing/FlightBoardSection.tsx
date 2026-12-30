import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DemoTag } from "../ui/Badge";

// Mirrors real seeded demo listings in server/src/seed.ts
const SAMPLE_BOARD = [
  { flight: "6E-345", airline: "IndiGo", from: "BOM", to: "DEL", time: "06:30", spare: "12 kg", rate: "₹100", status: "ACTIVE" },
  { flight: "AI-657", airline: "Air India", from: "BOM", to: "BLR", time: "10:15", spare: "20 kg", rate: "₹90", status: "ACTIVE" },
  { flight: "SG-158", airline: "SpiceJet", from: "BOM", to: "HYD", time: "08:00", spare: "11 kg", rate: "₹80", status: "ACTIVE" },
  { flight: "UK-855", airline: "Vistara", from: "DEL", to: "BLR", time: "14:30", spare: "13 kg", rate: "₹150", status: "ACTIVE" },
  { flight: "QP-1403", airline: "Akasa Air", from: "BLR", to: "MAA", time: "16:00", spare: "12 kg", rate: "₹70", status: "ACTIVE" },
];

export function FlightBoardSection() {
  return (
    <section className="bg-[#f4f6f9] dark:bg-[#08111d] border-t border-[#d8e0ea] dark:border-[#1e3046]">
      <div className="max-w-7xl mx-auto section-gutter py-20 sm:py-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#4d6075] dark:text-[#8da2b8]">
                Departure board
              </span>
              <DemoTag label="SEEDED DEMO" />
            </div>
            <h2
              data-split
              className="font-display text-[clamp(1.8rem,3.4vw,2.75rem)] font-semibold text-[#0d1b2a] dark:text-[#edf2f7] leading-[1.08]"
            >
              Sample listings on active routes
            </h2>
          </div>

          <Link
            to="/login"
            className="m-link m-link--quiet inline-flex items-center gap-1.5 text-sm font-medium text-[#1e3a5f] dark:text-[#38bdf8] self-start sm:self-auto"
          >
            Sign in with a demo account
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Column headers */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-4 pb-3 border-b border-[#0d1b2a]/15 dark:border-white/15 font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8]">
          <span className="col-span-2">Flight</span>
          <span className="col-span-3">Carrier</span>
          <span className="col-span-2">Route</span>
          <span className="col-span-1">Dep</span>
          <span className="col-span-1 text-right">Spare</span>
          <span className="col-span-1 text-right">Rate</span>
          <span className="col-span-2 text-right">Status</span>
        </div>

        {/* Tabular departure rows */}
        <div data-reveal="group" className="divide-y divide-[#d8e0ea] dark:divide-[#1e3046] border-b border-[#d8e0ea] dark:border-[#1e3046]">
          {SAMPLE_BOARD.map((row) => (
            <Link
              key={row.flight}
              to="/login"
              className="group grid grid-cols-2 md:grid-cols-12 gap-y-2 md:gap-4 px-4 py-4 md:py-5 items-center tabular transition-colors hover:bg-white dark:hover:bg-[#0e1b2c]"
            >
              <span className="md:col-span-2 font-mono text-sm font-semibold text-[#1e3a5f] dark:text-[#38bdf8]">
                {row.flight}
              </span>
              <span className="md:col-span-3 text-sm text-[#4d6075] dark:text-[#8da2b8] text-right md:text-left">
                {row.airline}
              </span>
              <span className="md:col-span-2 font-display text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
                {row.from} <span className="text-[#0ea5e9] font-mono text-xs mx-1">&rarr;</span> {row.to}
              </span>
              <span className="hidden md:block md:col-span-1 font-mono text-xs text-[#4d6075] dark:text-[#8da2b8]">
                {row.time}
              </span>
              <span className="md:col-span-1 font-mono text-sm text-[#0d1b2a] dark:text-[#edf2f7] text-right">
                {row.spare}
              </span>
              <span className="md:col-span-1 font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400 text-right">
                {row.rate}/kg
              </span>
              <span className="md:col-span-2 flex justify-end items-center gap-2 font-mono text-[10px] tracking-[0.08em] text-emerald-700 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                {row.status}
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-4 font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8]">
          Rows above reflect pre-seeded demo listings in the repository database. No real flights or bookings are executed.
        </p>
      </div>
    </section>
  );
}
