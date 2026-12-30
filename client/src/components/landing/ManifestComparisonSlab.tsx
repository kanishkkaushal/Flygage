import React from "react";
import { DemoTag } from "../ui/Badge";

const BENCHMARKS = [
  {
    label: "Typical airline excess fee",
    note: "Illustrative domestic counter rate",
    rate: "₹350–₹500 / kg",
    width: "100%",
    barClass: "bg-white/25",
    valueClass: "text-white",
  },
  {
    label: "Peer-matched Flygage listing",
    note: "Range across seeded demo flights",
    rate: "₹70–₹150 / kg",
    width: "30%",
    barClass: "bg-[#38bdf8]",
    valueClass: "text-[#38bdf8]",
  },
];

export function ManifestComparisonSlab() {
  return (
    <section className="m-cover__over bg-[#0f2239] dark:bg-[#060d17] text-[#edf2f7] border-t border-white/10">
      <div className="max-w-7xl mx-auto section-gutter py-24 sm:py-32">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7dd3fc]">
                Unit economics
              </span>
              <DemoTag label="ILLUSTRATIVE" />
            </div>

            <h2
              data-split
              className="font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-white [text-wrap:balance]"
            >
              Empty weight already paid for shouldn&rsquo;t cost extra twice.
            </h2>

            <p className="mt-6 text-base leading-[1.65] text-slate-300 max-w-[46ch]">
              Most domestic fares bundle checked baggage whether you pack 3 kg or 15 kg. On the
              same plane, another passenger pays counter penalties for the exact difference.
            </p>
          </div>

          <div className="lg:col-span-6 lg:pt-8 space-y-10">
            {BENCHMARKS.map((row) => (
              <div key={row.label} className="space-y-3">
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-white">{row.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{row.note}</p>
                  </div>
                  <p className={`font-mono text-base sm:text-lg font-semibold tabular shrink-0 ${row.valueClass}`}>
                    {row.rate}
                  </p>
                </div>
                <div className="h-3 w-full bg-white/10 rounded-[2px] overflow-hidden">
                  <div
                    className={`h-full rounded-[2px] ${row.barClass}`}
                    style={{ width: row.width }}
                  />
                </div>
              </div>
            ))}

            <div className="pt-8 border-t border-white/10 grid grid-cols-2 gap-8 tabular">
              <div>
                <p className="font-display text-3xl sm:text-4xl font-semibold text-white">
                  10 kg
                </p>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Example spare capacity sold at ₹100/kg offsets ₹1,000 of a LITE ticket.
                </p>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-4xl font-semibold text-[#38bdf8]">
                  ~65%
                </p>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Simulated savings versus an illustrative ₹350/kg excess counter fee.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
