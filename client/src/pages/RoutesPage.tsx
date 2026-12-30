import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DemoTag } from "../components/ui/Badge";

// Mirrors real seeded demo listings in server/src/seed.ts
const SAMPLE_ROUTES = [
  { flight: "6E-345", airline: "IndiGo", from: "BOM", to: "DEL", time: "06:30", capacity: "12 kg", rate: "₹100", status: "Active" },
  { flight: "AI-657", airline: "Air India", from: "BOM", to: "BLR", time: "10:15", capacity: "20 kg", rate: "₹90", status: "Active" },
  { flight: "SG-158", airline: "SpiceJet", from: "BOM", to: "HYD", time: "08:00", capacity: "11 kg", rate: "₹80", status: "Active" },
  { flight: "UK-855", airline: "Vistara", from: "DEL", to: "BLR", time: "14:30", capacity: "13 kg", rate: "₹150", status: "Active" },
  { flight: "QP-1403", airline: "Akasa Air", from: "BLR", to: "MAA", time: "16:00", capacity: "12 kg", rate: "₹70", status: "Active" },
];

export default function RoutesPage() {
  return (
    <div className="bg-[#F8F5ED] dark:bg-[#0A1324] min-h-[70svh]">
      <div className="max-w-6xl mx-auto section-gutter py-20 sm:py-28 space-y-16">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-[#E2DACB] dark:border-[#1F304D]">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6A2F] dark:text-[#D6B77A]">
                Departure board
              </p>
              <DemoTag label="Seeded demo" />
            </div>
            <h1 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-bold text-[#101D35] dark:text-[#F8F5ED] leading-[1.08]">
              Sample flights
            </h1>
            <p className="mt-4 text-base text-[#4D5E73] dark:text-[#A8B8CD] max-w-[50ch] leading-relaxed">
              Explore pre-seeded domestic flights demonstrating available spare checked capacity
              and typical peer rates.
            </p>
          </div>

          <Link
            to="/login"
            className="m-link font-display text-sm font-semibold text-[#263D5B] dark:text-[#D6B77A] inline-flex items-center gap-1.5 shrink-0"
          >
            Sign in to test matching
            <ArrowRight className="w-4 h-4" />
          </Link>
        </header>

        {/* Timetable rows */}
        <section>
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 pb-4 border-b border-[#101D35]/15 dark:border-white/15 font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4D5E73] dark:text-[#9EB0C7]">
            <span className="col-span-2">Flight</span>
            <span className="col-span-3">Airline</span>
            <span className="col-span-2">Route</span>
            <span className="col-span-1">Dep</span>
            <span className="col-span-2 text-right">Spare capacity</span>
            <span className="col-span-2 text-right">Rate / kg</span>
          </div>

          <div className="divide-y divide-[#E2DACB] dark:divide-[#1F304D] border-b border-[#E2DACB] dark:border-[#1F304D]">
            {SAMPLE_ROUTES.map((row) => (
              <Link
                key={row.flight}
                to="/login"
                className="grid grid-cols-2 md:grid-cols-12 gap-y-2 md:gap-4 px-5 py-6 items-center tabular transition-colors hover:bg-white dark:hover:bg-[#101D35]"
              >
                <span className="md:col-span-2 font-mono text-sm font-semibold text-[#263D5B] dark:text-[#8FB4DB]">
                  {row.flight}
                </span>
                <span className="md:col-span-3 text-sm text-[#4D5E73] dark:text-[#A8B8CD] text-right md:text-left">
                  {row.airline}
                </span>
                <span className="md:col-span-2 font-display text-base font-semibold text-[#101D35] dark:text-[#F8F5ED]">
                  {row.from} <span className="text-[#C5A059] dark:text-[#D6B77A] mx-1">&rarr;</span> {row.to}
                </span>
                <span className="hidden md:block md:col-span-1 font-mono text-xs text-[#4D5E73] dark:text-[#9EB0C7]">
                  {row.time}
                </span>
                <span className="md:col-span-2 font-mono text-sm text-[#263D5B] dark:text-[#A9C4E2] text-right">
                  {row.capacity}
                </span>
                <span className="md:col-span-2 font-mono text-sm font-semibold text-[#8A6A2F] dark:text-[#D6B77A] text-right">
                  {row.rate}/kg
                </span>
              </Link>
            ))}
          </div>

          <p className="mt-5 text-xs text-[#647488] dark:text-[#7E92AB]">
            All flights shown above are seeded demo entries for concept validation. No real
            bookings or baggage transfers are executed.
          </p>
        </section>

        {/* Quiet cost comparison summary */}
        <section className="pt-8 border-t border-[#E2DACB] dark:border-[#1F304D] grid md:grid-cols-2 gap-12 items-start">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#263D5B] dark:text-[#8FB4DB] mb-3">
              Why the price gap exists
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#101D35] dark:text-[#F8F5ED] leading-snug">
              Illustrative counter fees vs peer capacity
            </h2>
          </div>

          <div className="space-y-6 tabular">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[#4D5E73] dark:text-[#A8B8CD]">Illustrative airline excess fee</span>
                <span className="font-mono font-semibold text-[#101D35] dark:text-[#F8F5ED]">₹800 / kg</span>
              </div>
              <div className="h-2.5 bg-[#E2DACB] dark:bg-[#1F304D] rounded-[2px] overflow-hidden">
                <div className="h-full w-full bg-[#101D35]/35 dark:bg-white/30" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[#4D5E73] dark:text-[#A8B8CD]">Seeded demo listing range</span>
                <span className="font-mono font-semibold text-[#8A6A2F] dark:text-[#D6B77A]">₹70–₹150 / kg</span>
              </div>
              <div className="h-2.5 bg-[#E2DACB] dark:bg-[#1F304D] rounded-[2px] overflow-hidden">
                <div className="h-full w-[22%] bg-[#D6B77A]" />
              </div>
            </div>

            <Link
              to="/calculator"
              className="m-link font-display text-sm font-semibold text-[#263D5B] dark:text-[#D6B77A] inline-flex items-center gap-1.5 pt-2"
            >
              Open savings calculator
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
