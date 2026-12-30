import React from "react";
import { ArrowRight, Plane } from "lucide-react";
import { FlightStrip } from "../domain/FlightStrip";
import { DemoTag } from "../ui/Badge";
import { MotionButton } from "../ui/Button";

interface BoardingPassHeroProps {
  onLite: () => void;
  onHeavy: () => void;
}

export function BoardingPassHero({ onLite, onHeavy }: BoardingPassHeroProps) {
  return (
    <section className="relative overflow-x-clip border-b border-[#d8e0ea] dark:border-[#1e3046] bg-[#f4f6f9] dark:bg-[#08111d]">
      <div className="max-w-7xl mx-auto section-gutter pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-end">
          {/* Left editorial headline & actions — 7 columns */}
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#4d6075] dark:text-[#8da2b8] mb-6">
              Same-flight baggage marketplace · MVP simulation
            </p>

            <h1
              data-hero-text
              className="font-display text-[clamp(2.8rem,6.4vw,5.4rem)] font-bold text-[#0d1b2a] dark:text-[#edf2f7] leading-[0.98] tracking-[-0.035em] [text-wrap:balance]"
            >
              Unused baggage.
              <br />
              Shared on your flight.
            </h1>

            <p className="mt-7 text-[clamp(1.02rem,1.4vw,1.18rem)] leading-[1.6] text-[#4d6075] dark:text-[#8da2b8] max-w-[46ch]">
              LITE passengers list spare checked allowance. HEAVY passengers on the exact same
              flight match directly and skip steep airline excess fees.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <MotionButton
                type="button"
                variant="primary"
                size="lg"
                magnetic
                label="List spare capacity"
                onClick={onLite}
                iconRight={<ArrowRight className="w-4 h-4" />}
              />
              <MotionButton
                type="button"
                variant="outline"
                size="lg"
                label="Find extra weight"
                onClick={onHeavy}
              />
            </div>

            <p className="mt-6 text-xs text-[#4d6075] dark:text-[#8da2b8] max-w-[56ch] leading-relaxed">
              Concept validation only. No real money or luggage transfers are authorized on this
              prototype. Always comply with airline terms of carriage.
            </p>
          </div>

          {/* Right boarding-pass manifest preview — 5 columns, subtle drift */}
          <div className="lg:col-span-5 flex lg:justify-end">
            <div data-drift="-20" className="w-full max-w-[390px]">
              <div
                data-hero-media
                className="w-full bg-white dark:bg-[#0e1b2c] border border-[#c7d2df] dark:border-[#243852] rounded-md overflow-hidden shadow-[0_18px_45px_-28px_rgba(13,27,42,0.45)]"
              >
              {/* Navy header band */}
              <div className="bg-[#1e3a5f] dark:bg-[#122640] px-5 py-3.5 flex items-center justify-between text-white">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                  <Plane className="w-3.5 h-3.5 text-[#38bdf8] -rotate-45" />
                  Baggage Pass
                </span>
                <DemoTag label="SAMPLE" />
              </div>

              {/* Route & flight info */}
              <div className="px-5 pt-5 pb-4">
                <div className="flex items-center justify-between mb-4 font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8] tabular">
                  <span>INDIGO · 6E-345</span>
                  <span>06:30 IST</span>
                </div>
                <FlightStrip origin="Mumbai (BOM)" destination="Delhi (DEL)" />
              </div>

              {/* Perforation */}
              <div className="ticket-notch px-5">
                <div className="ticket-divider" />
              </div>

              {/* Allowance split */}
              <div className="px-5 py-4 space-y-3 tabular">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                    Ticket Allowance
                  </span>
                  <span className="font-mono text-sm font-medium text-[#0d1b2a] dark:text-[#edf2f7]">
                    15.0 kg
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                    LITE Planned Bag
                  </span>
                  <span className="font-mono text-sm text-[#4d6075] dark:text-[#8da2b8]">
                    3.0 kg
                  </span>
                </div>

                {/* Proportional allowance bar */}
                <div className="pt-1">
                  <div className="h-2 w-full rounded-[2px] bg-[#e6ecf2] dark:bg-[#17283d] overflow-hidden flex">
                    <div className="h-full w-[20%] bg-[#1e3a5f] dark:bg-slate-400" />
                    <div className="h-full w-[80%] bg-[#0ea5e9]" />
                  </div>
                  <div className="flex justify-between mt-1.5 font-mono text-[10px] uppercase tracking-wider">
                    <span className="text-[#4d6075] dark:text-[#8da2b8]">Used · 3 kg</span>
                    <span className="text-[#0284c7] dark:text-[#38bdf8] font-medium">
                      Spare · 12 kg
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer stub */}
              <div className="px-5 py-3.5 bg-[#f9fafc] dark:bg-[#0b1625] border-t border-[#e6ecf2] dark:border-[#17283d] flex items-center justify-between tabular">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                    Listed Rate
                  </p>
                  <p className="font-display text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                    ₹100 <span className="text-xs font-mono font-normal text-[#4d6075] dark:text-[#8da2b8]">/ kg</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                    vs Airline Fee*
                  </p>
                  <p className="font-mono text-xs text-[#4d6075] dark:text-[#8da2b8] line-through">
                    ₹350 / kg
                  </p>
                </div>
              </div>

              {/* Pure CSS barcode strip */}
              <div className="px-5 py-3 border-t border-[#e6ecf2] dark:border-[#17283d] flex items-center justify-between gap-4">
                <div
                  aria-hidden="true"
                  className="h-6 flex-1 opacity-75 dark:opacity-60"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, currentColor 0px, currentColor 2px, transparent 2px, transparent 4px, currentColor 4px, currentColor 5px, transparent 5px, transparent 8px, currentColor 8px, currentColor 11px, transparent 11px, transparent 13px)",
                  }}
                />
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#4d6075] dark:text-[#8da2b8] shrink-0">
                  FG-6E345
                </span>
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
