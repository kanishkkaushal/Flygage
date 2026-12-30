import React, { useState } from "react";
import { formatCurrency } from "../../lib/utils";

const AIRLINE_BENCHMARK_PER_KG = 800;

export function SavingsCalculator() {
  const [kg, setKg] = useState(10);
  const [rate, setRate] = useState(150);

  const liteEarnings = kg * rate;
  const airlineCost = kg * AIRLINE_BENCHMARK_PER_KG;
  const heavySavings = Math.max(0, airlineCost - liteEarnings);

  return (
    <section className="bg-[#F8F5ED] dark:bg-[#0A1324]">
      <div className="max-w-6xl mx-auto section-gutter py-16 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          {/* Sliders */}
          <div className="lg:col-span-5 space-y-10">
            <div>
              <div className="flex items-baseline justify-between mb-3.5">
                <label
                  htmlFor="calc-kg"
                  className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#4D5E73] dark:text-[#9EB0C7]"
                >
                  Extra weight needed
                </label>
                <span className="font-mono text-base font-semibold text-[#101D35] dark:text-[#F8F5ED] tabular">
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
              <div className="flex justify-between font-mono text-[11px] text-[#7E8C9E] dark:text-[#6B7E96] mt-2">
                <span>1 kg</span>
                <span>20 kg</span>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-3.5">
                <label
                  htmlFor="calc-rate"
                  className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#4D5E73] dark:text-[#9EB0C7]"
                >
                  Agreed rate per kg
                </label>
                <span className="font-mono text-base font-semibold text-[#101D35] dark:text-[#F8F5ED] tabular">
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
              <div className="flex justify-between font-mono text-[11px] text-[#7E8C9E] dark:text-[#6B7E96] mt-2">
                <span>₹60/kg</span>
                <span>₹500/kg</span>
              </div>
            </div>

            <p className="text-xs text-[#647488] dark:text-[#7E92AB] leading-relaxed">
              Simulation uses an illustrative ₹800/kg airline excess baggage fee benchmark. LITE
              passengers may set rates up to ₹500/kg.
            </p>
          </div>

          {/* Readout */}
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="border border-[#E2DACB] dark:border-[#1F304D] rounded-md bg-white dark:bg-[#101D35] overflow-hidden tabular">
              <div className="px-7 py-4 border-b border-[#EFEADE] dark:border-[#1A2B45] flex items-center justify-between font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4D5E73] dark:text-[#9EB0C7]">
                <span>Estimated Summary</span>
                <span className="font-mono">{kg} kg @ {formatCurrency(rate)}</span>
              </div>

              <div className="divide-y divide-[#EFEADE] dark:divide-[#1A2B45]">
                <div className="px-7 py-8 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-display text-sm font-semibold text-[#263D5B] dark:text-[#8FB4DB]">
                      LITE earns
                    </p>
                    <p className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] mt-1">
                      Direct peer settlement (zero MVP fee)
                    </p>
                  </div>
                  <p className="font-display text-3xl sm:text-4xl font-bold text-[#263D5B] dark:text-[#8FB4DB]">
                    {formatCurrency(liteEarnings)}
                  </p>
                </div>

                <div className="px-7 py-8 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-display text-sm font-semibold text-[#8A6A2F] dark:text-[#D6B77A]">
                      HEAVY saves
                    </p>
                    <p className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] mt-1">
                      Versus {formatCurrency(airlineCost)} illustrative airline fee
                    </p>
                  </div>
                  <p className="font-display text-3xl sm:text-4xl font-bold text-[#8A6A2F] dark:text-[#D6B77A]">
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
