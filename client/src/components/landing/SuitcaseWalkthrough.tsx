import React, { useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { SuitcaseStage3D, type StoryMode } from "./SuitcaseStage3D";

const CHAPTERS = [
  {
    code: "STEP 01",
    shortLabel: "01 · Pack light",
    title: "List the space you leave behind",
    body: "LITE travels with a 3 kg carry-on and lists 12 kg spare allowance. HEAVY still carries excess weight on the same flight.",
    metricLabel: "Before matching",
    metricValue: "LITE 3/15 kg · HEAVY excess",
    accentClass: "text-[#0284c7] dark:text-[#38bdf8]",
  },
  {
    code: "STEP 02",
    shortLabel: "02 · Match",
    title: "Match on the exact same flight",
    body: "Both travelers verify airline, flight number, and date, then head toward the public departures concourse.",
    metricLabel: "Match criteria",
    metricValue: "6E-345 · BOM → DEL · Same date",
    accentClass: "text-[#0284c7] dark:text-[#38bdf8]",
  },
  {
    code: "STEP 03",
    shortLabel: "03 · Exchange",
    title: "Inspect openly, then swap",
    body: "Inside the concourse after security entry, both inspect contents together as the checked bag moves across to LITE.",
    metricLabel: "Handover zone",
    metricValue: "After security · Before check-in",
    accentClass: "text-[#0284c7] dark:text-[#38bdf8]",
  },
  {
    code: "STEP 04",
    shortLabel: "04 · Check in",
    title: "Weigh and tag together",
    body: "Both walk to the airline counter side by side, place the bag on the scale, and settle directly peer-to-peer.",
    metricLabel: "Settlement",
    metricValue: "Direct P2P · Cleared at counter",
    accentClass: "text-emerald-700 dark:text-emerald-400",
  },
];

export function SuitcaseWalkthrough() {
  const trackRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [storyMode, setStoryMode] = useState<StoryMode>("auto");
  const [activeChapter, setActiveChapter] = useState(0);

  const handleSelectMode = (mode: StoryMode) => {
    if (mode === "auto") {
      setStoryMode("auto");
      return;
    }

    const track = trackRef.current;
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const scrollable = track ? track.offsetHeight - vh : 0;

    // If pinned scrolling is active, smoothly scroll to the chosen chapter so native scroll stays in sync.
    if (track && scrollable > 60) {
      const targetFractions = [0.06, 0.37, 0.62, 0.96];
      const top = track.getBoundingClientRect().top + window.scrollY + scrollable * targetFractions[mode];
      setStoryMode("auto");
      setActiveChapter(mode);
      window.scrollTo({ top, behavior: "smooth" });
      return;
    }

    // Fallback when unpinned (e.g. reduced motion)
    setStoryMode(mode);
    setActiveChapter(mode);
  };

  return (
    <section
      id="how-it-works"
      ref={trackRef}
      aria-label="How Flygage works"
      className="m-story relative bg-[#edf1f6] dark:bg-[#0b1523]"
      style={{ "--steps": CHAPTERS.length } as React.CSSProperties}
    >
      <div className="m-story__stage">
        <div className="max-w-7xl mx-auto section-gutter h-full pt-[4.5rem] pb-5 md:py-0 flex flex-col justify-center">
          <div className="grid md:grid-cols-12 gap-5 md:gap-8 lg:gap-12 items-center w-full">
            {/* Left column: 3D Two-Character Departures Concourse Story */}
            <div className="md:col-span-7 flex flex-col min-w-0">
              <div
                data-cursor="Turn"
                className="relative h-[clamp(230px,40svh,350px)] md:h-[520px] w-full rounded-md border border-[#d4dce6] dark:border-[#1c2e44] bg-gradient-to-b from-[#f7f9fc] to-[#e7edf4] dark:from-[#0f1d30] dark:to-[#08121f] overflow-hidden"
              >
                <SuitcaseStage3D
                  trackRef={trackRef}
                  storyMode={storyMode}
                  progressBarRef={progressBarRef}
                  onChapterChange={(ch) => {
                    if (storyMode === "auto") setActiveChapter(ch);
                  }}
                />

                {/* Minimal top-left character key */}
                <div className="absolute top-3.5 left-4 flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8] pointer-events-none">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#1e3a5f] dark:bg-[#38bdf8]" />
                    LITE
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#b45309] dark:bg-[#fbbf24]" />
                    HEAVY
                  </span>
                </div>

                {/* Bottom-left interaction hint */}
                <div className="absolute bottom-3.5 left-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8] pointer-events-none">
                  <RotateCw className="w-3 h-3" />
                  Drag to orbit · Click to wave
                </div>

                {/* 60fps hairline scroll progress indicator */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1e3a5f]/10 dark:bg-white/10 pointer-events-none"
                >
                  <div
                    ref={progressBarRef}
                    className="h-full w-full bg-[#0ea5e9] origin-left"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>
              </div>

              {/* Accessible step controls (also lets users preview any beat on mobile or desktop) */}
              <div
                role="tablist"
                aria-label="Story step selector"
                className="mt-2.5 md:mt-3.5 flex flex-nowrap overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0 gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={storyMode === "auto"}
                  onClick={() => handleSelectMode("auto")}
                  className={`shrink-0 whitespace-nowrap min-h-[36px] px-3 rounded-[4px] font-mono text-[11px] uppercase tracking-[0.06em] border transition-colors ${
                    storyMode === "auto"
                      ? "bg-[#1e3a5f] text-white border-[#1e3a5f] dark:bg-[#0ea5e9] dark:text-[#08111d] dark:border-[#0ea5e9]"
                      : "bg-white/80 dark:bg-[#0e1b2c] text-[#4d6075] dark:text-[#8da2b8] border-[#cfd8e3] dark:border-[#1e3046] hover:border-[#1e3a5f]/50 dark:hover:border-sky-400/50"
                  }`}
                >
                  Scroll
                </button>
                {CHAPTERS.map((chapter, idx) => {
                  const isActive =
                    storyMode === idx || (storyMode === "auto" && activeChapter === idx);
                  return (
                    <button
                      key={chapter.code}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectMode(idx as StoryMode)}
                      className={`shrink-0 whitespace-nowrap min-h-[36px] px-3 rounded-[4px] font-mono text-[11px] uppercase tracking-[0.06em] border transition-colors ${
                        storyMode === idx
                          ? "bg-[#1e3a5f] text-white border-[#1e3a5f] dark:bg-[#0ea5e9] dark:text-[#08111d] dark:border-[#0ea5e9]"
                          : isActive
                          ? "bg-[#1e3a5f]/10 text-[#1e3a5f] border-[#1e3a5f]/30 dark:bg-sky-500/15 dark:text-[#38bdf8] dark:border-sky-400/35"
                          : "bg-white/80 dark:bg-[#0e1b2c] text-[#4d6075] dark:text-[#8da2b8] border-[#cfd8e3] dark:border-[#1e3046] hover:border-[#1e3a5f]/50 dark:hover:border-sky-400/50"
                      }`}
                    >
                      {chapter.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right column: synchronized 4-step narrative */}
            <div className="md:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0284c7] dark:text-[#38bdf8] mb-2 md:mb-5">
                How the handoff works
              </p>

              <div className="m-story__steps">
                {CHAPTERS.map((chapter, idx) => {
                  const forcedActive = storyMode !== "auto" && storyMode === idx;
                  const forcedInactive = storyMode !== "auto" && storyMode !== idx;
                  return (
                    <div
                      key={chapter.code}
                      className={`m-story__step ${forcedActive ? "!opacity-100 !translate-y-0 !pointer-events-auto" : ""} ${forcedInactive ? "!opacity-0 !pointer-events-none" : ""}`}
                    >
                      <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8] mb-1.5 md:mb-3">
                        {chapter.code}
                      </p>
                      <h2 className="font-display text-[clamp(1.35rem,4.5vw,2.5rem)] font-semibold text-[#0d1b2a] dark:text-[#edf2f7] leading-[1.1] tracking-[-0.025em] mb-2 md:mb-4">
                        {chapter.title}
                      </h2>
                      <p className="text-[13.5px] sm:text-sm md:text-base leading-[1.55] md:leading-[1.65] text-[#4d6075] dark:text-[#8da2b8] max-w-[38ch]">
                        {chapter.body}
                      </p>
                      <div className="mt-3.5 pt-2.5 md:mt-7 md:pt-4 border-t border-[#cfd8e3] dark:border-[#1e3046]">
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                          {chapter.metricLabel}
                        </p>
                        <p className={`font-mono text-xs md:text-sm font-medium mt-0.5 md:mt-1 tabular ${chapter.accentClass}`}>
                          {chapter.metricValue}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
