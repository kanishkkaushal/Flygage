import React, { useState } from "react";
import { formatCurrency } from "../../lib/utils";

const AIRLINE_BENCHMARK_PER_KG = 800;

export function SavingsCalculator() {
  const [kg, setKg] = useState(10);
  const [rate, setRate] = useState(100);

  const liteEarnings = kg * rate;
  const airlineCost = kg * AIRLINE_BENCHMARK_PER_KG;
  const heavySavings = Math.max(0, airlineCost - liteEarnings);

  return (
    <section className="bg-white dark:bg-[#0b1523] border-t border-[#d8e0ea] dark:border-[#1e3046]">
      <div className="max-w-7xl mx-auto section-gutter py-20 sm:py-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Controls — left 5 columns */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#4d6075] dark:text-[#8da2b8] mb-3">
              Estimate calculator
            </p>
            <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.6rem)] font-semibold text-[#0d1b2a] dark:text-[#edf2f7] leading-[1.08] mb-4">
              Test the weight split
            </h2>
            <p className="text-sm leading-relaxed text-[#4d6075] dark:text-[#8da2b8] mb-9 max-w-[40ch]">
              Adjust spare weight and per-kg rate to compare simulated direct P2P value against an
              illustrative ₹800/kg airline excess fee.
            </p>

            <div className="space-y-8">
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label
                    htmlFor="calc-kg"
                    className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]"
                  >
                    Spare weight shared
                  </label>
                  <span className="font-mono text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7] tabular">
                    {kg} kg
                  </span>
                </div>
                <input
                  id="calc-kg"
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={kg}
                  onChange={(e) => setKg(Number(e.target.value))}
                  className="fg-range"
                />
                <div className="flex justify-between font-mono text-[10px] text-[#7c8ea3] dark:text-[#566b82] mt-2">
                  <span>1 kg</span>
                  <span>20 kg</span>
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label
                    htmlFor="calc-rate"
                    className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]"
                  >
                    Agreed rate per kg
                  </label>
                  <span className="font-mono text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7] tabular">
                    {formatCurrency(rate)} / kg
                  </span>
                </div>
                <input
                  id="calc-rate"
                  type="range"
                  min={60}
                  max={500}
                  step={10}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="fg-range"
                />
                <div className="flex justify-between font-mono text-[10px] text-[#7c8ea3] dark:text-[#566b82] mt-2">
                  <span>₹60/kg</span>
                  <span>₹500/kg</span>
                </div>
              </div>
            </div>
          </div>

          {/* Readout ledger — right 7 columns */}
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="border border-[#d8e0ea] dark:border-[#1e3046] rounded-md bg-[#f4f6f9] dark:bg-[#08111d] overflow-hidden tabular">
              <div className="px-6 py-4 border-b border-[#d8e0ea] dark:border-[#1e3046] flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                <span>Simulated Manifest Summary</span>
                <span>{kg} kg @ {formatCurrency(rate)}</span>
              </div>

              <div className="divide-y divide-[#d8e0ea] dark:divide-[#1e3046]">
                <div className="px-6 py-6 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#0d1b2a] dark:text-[#edf2f7]">
                      LITE passenger receives
                    </p>
                    <p className="text-xs text-[#4d6075] dark:text-[#8da2b8] mt-0.5">
                      Direct P2P settlement (zero platform fee in MVP)
                    </p>
                  </div>
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-[#1e3a5f] dark:text-sky-300">
                    {formatCurrency(liteEarnings)}
                  </p>
                </div>

                <div className="px-6 py-6 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#0d1b2a] dark:text-[#edf2f7]">
                      HEAVY passenger saves
                    </p>
                    <p className="text-xs text-[#4d6075] dark:text-[#8da2b8] mt-0.5">
                      Compared against {formatCurrency(airlineCost)} illustrative airline counter fee
                    </p>
                  </div>
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(heavySavings)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
