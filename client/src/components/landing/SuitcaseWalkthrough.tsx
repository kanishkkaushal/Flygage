import React, { useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { SuitcaseStage3D, type SuitcaseViewMode } from "./SuitcaseStage3D";

const CHAPTERS = [
  {
    code: "STEP 01",
    title: "List the space you leave behind",
    body: "You booked a 15 kg allowance and packed 3 kg. List the remaining 12 kg on your flight at your own rate.",
    metricLabel: "Typical allowance split",
    metricValue: "3 kg used / 12 kg open",
  },
  {
    code: "STEP 02",
    title: "Match the exact same flight",
    body: "HEAVY passengers search by airline, flight number, and date—comparing verified capacity side by side.",
    metricLabel: "Matching criteria",
    metricValue: "Airline · Flight · Date",
  },
  {
    code: "STEP 03",
    title: "Meet after entry, check in together",
    body: "Inspect bags openly between terminal security entry and the airline counter, then settle directly peer-to-peer.",
    metricLabel: "Settlement model",
    metricValue: "Direct P2P · No escrow",
  },
];

const VIEW_MODES: { id: SuitcaseViewMode; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "allowance", label: "Allowance" },
  { id: "spare", label: "Spare Band" },
  { id: "tag", label: "Claim Tag" },
];

export function SuitcaseWalkthrough() {
  const trackRef = useRef<HTMLElement>(null);
  const [viewMode, setViewMode] = useState<SuitcaseViewMode>("auto");

  return (
    <section
      id="how-it-works"
      ref={trackRef}
      aria-label="How Flygage works"
      className="m-story relative bg-[#edf1f6] dark:bg-[#0b1523]"
      style={{ "--steps": 3 } as React.CSSProperties}
    >
      <div className="m-story__stage">
        <div className="max-w-7xl mx-auto section-gutter h-full py-16 md:py-0 flex flex-col justify-center">
          <div className="grid md:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
            {/* Left column: 3D suitcase stage */}
            <div className="md:col-span-6 lg:col-span-7 flex flex-col">
              <div
                data-cursor="Turn"
                className="relative h-[360px] sm:h-[440px] md:h-[520px] w-full rounded-md border border-[#d4dce6] dark:border-[#1c2e44] bg-gradient-to-b from-[#f7f9fc] to-[#e7edf4] dark:from-[#0f1d30] dark:to-[#08121f] overflow-hidden"
              >
                <SuitcaseStage3D trackRef={trackRef} viewMode={viewMode} />

                {/* Subtle bottom-left interaction caption */}
                <div className="absolute bottom-3.5 left-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8] pointer-events-none">
                  <RotateCw className="w-3 h-3" />
                  Drag to rotate · Click to swing tag
                </div>
              </div>

              {/* Accessible DOM controls mirroring 3D states */}
              <div
                role="tablist"
                aria-label="Suitcase view angle"
                className="mt-3.5 inline-flex flex-wrap gap-1.5"
              >
                {VIEW_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={viewMode === m.id}
                    onClick={() => setViewMode(m.id)}
                    className={`min-h-[36px] px-3 rounded-[4px] font-mono text-[11px] uppercase tracking-[0.06em] border transition-colors ${
                      viewMode === m.id
                        ? "bg-[#1e3a5f] text-white border-[#1e3a5f] dark:bg-[#0ea5e9] dark:text-[#08111d] dark:border-[#0ea5e9]"
                        : "bg-white/80 dark:bg-[#0e1b2c] text-[#4d6075] dark:text-[#8da2b8] border-[#cfd8e3] dark:border-[#1e3046] hover:border-[#1e3a5f]/50 dark:hover:border-sky-400/50"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right column: concise pinned chapters */}
            <div className="md:col-span-6 lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0284c7] dark:text-[#38bdf8] mb-5">
                How the handoff works
              </p>

              <div className="m-story__steps">
                {CHAPTERS.map((chapter) => (
                  <div key={chapter.code} className="m-story__step">
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8] mb-3">
                      {chapter.code}
                    </p>
                    <h2 className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-semibold text-[#0d1b2a] dark:text-[#edf2f7] leading-[1.08] tracking-[-0.025em] mb-4">
                      {chapter.title}
                    </h2>
                    <p className="text-[15px] sm:text-base leading-[1.65] text-[#4d6075] dark:text-[#8da2b8] max-w-[38ch]">
                      {chapter.body}
                    </p>
                    <div className="mt-7 pt-4 border-t border-[#cfd8e3] dark:border-[#1e3046]">
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                        {chapter.metricLabel}
                      </p>
                      <p className="font-mono text-sm font-medium text-[#1e3a5f] dark:text-sky-300 mt-1 tabular">
                        {chapter.metricValue}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
