import React, { useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { SuitcaseStage3D, type StoryMode } from "./SuitcaseStage3D";

const CHAPTERS = [
  {
    code: "01",
    shortLabel: "01 · Pack light",
    title: "List unused capacity",
    body: "LITE travels with a compact carry-on and lists spare allowance. HEAVY brings extra baggage on the same flight.",
    metricLabel: "Before matching",
    metricValue: "LITE 3/15 kg · HEAVY excess",
    accentClass: "text-[#263D5B] dark:text-[#8FB4DB]",
  },
  {
    code: "02",
    shortLabel: "02 · Match",
    title: "Match the same flight",
    body: "Both confirm airline, flight number, and date, then walk toward the public departures concourse.",
    metricLabel: "Flight match",
    metricValue: "6E-345 · BOM → DEL",
    accentClass: "text-[#263D5B] dark:text-[#8FB4DB]",
  },
  {
    code: "03",
    shortLabel: "03 · Exchange",
    title: "Inspect openly, then swap",
    body: "After terminal entry and before check-in, both inspect contents together as the bag shifts to LITE's capacity.",
    metricLabel: "Handover zone",
    metricValue: "Public departures concourse",
    accentClass: "text-[#8A6A2F] dark:text-[#D6B77A]",
  },
  {
    code: "04",
    shortLabel: "04 · Check in",
    title: "Weigh and tag together",
    body: "Both walk to the counter together, weigh the luggage on the scale, and settle directly peer-to-peer.",
    metricLabel: "Outcome",
    metricValue: "Direct P2P settlement",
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

    if (track && scrollable > 60) {
      const targetFractions = [0.06, 0.37, 0.62, 0.96];
      const top =
        track.getBoundingClientRect().top + window.scrollY + scrollable * targetFractions[mode];
      setStoryMode("auto");
      setActiveChapter(mode);
      window.scrollTo({ top, behavior: "smooth" });
      return;
    }

    setStoryMode(mode);
    setActiveChapter(mode);
  };

  return (
    <section
      id="how-it-works"
      ref={trackRef}
      aria-label="How Flygage works"
      className="m-story relative bg-[#F8F5ED] dark:bg-[#0A1324]"
      style={{ "--steps": CHAPTERS.length } as React.CSSProperties}
    >
      <div className="m-story__stage">
        <div className="max-w-6xl mx-auto section-gutter h-full pt-[4.75rem] pb-6 md:py-0 flex flex-col justify-center">
          <div className="grid md:grid-cols-12 gap-6 md:gap-10 lg:gap-14 items-center w-full">
            {/* Left column: 3D two-character story */}
            <div className="md:col-span-7 flex flex-col min-w-0">
              <div
                data-cursor="Turn"
                className="relative h-[clamp(230px,40svh,350px)] md:h-[500px] w-full rounded-md border border-[#E2DACB] dark:border-[#1F304D] bg-gradient-to-b from-[#FFFFFF] to-[#F3EEE2] dark:from-[#101D35] dark:to-[#08101E] overflow-hidden"
              >
                <SuitcaseStage3D
                  trackRef={trackRef}
                  storyMode={storyMode}
                  progressBarRef={progressBarRef}
                  onChapterChange={(ch) => {
                    if (storyMode === "auto") setActiveChapter(ch);
                  }}
                />

                {/* Subtle role legend */}
                <div className="absolute top-3.5 left-4 flex items-center gap-4 font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4D5E73] dark:text-[#9EB0C7] pointer-events-none">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#263D5B] dark:bg-[#6F9AC7]" />
                    LITE
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#D6B77A]" />
                    HEAVY
                  </span>
                </div>

                {/* Interaction hint */}
                <div className="absolute bottom-3.5 left-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#647488] dark:text-[#7E92AB] pointer-events-none">
                  <RotateCw className="w-3 h-3" />
                  Drag to orbit · Tap to wave
                </div>

                {/* Scroll progress hairline */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#101D35]/10 dark:bg-white/10 pointer-events-none"
                >
                  <div
                    ref={progressBarRef}
                    className="h-full w-full bg-[#D6B77A] origin-left"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>
              </div>

              {/* Step selector tabs */}
              <div
                role="tablist"
                aria-label="Story step selector"
                className="mt-3 flex flex-nowrap overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0 gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={storyMode === "auto"}
                  onClick={() => handleSelectMode("auto")}
                  className={`shrink-0 whitespace-nowrap min-h-[36px] px-3 rounded-[4px] font-display text-[11px] font-semibold uppercase tracking-[0.06em] border transition-colors ${
                    storyMode === "auto"
                      ? "bg-[#101D35] text-[#F8F5ED] border-[#101D35] dark:bg-[#D6B77A] dark:text-[#101D35] dark:border-[#D6B77A]"
                      : "bg-white/80 dark:bg-[#101D35] text-[#4D5E73] dark:text-[#9EB0C7] border-[#E2DACB] dark:border-[#1F304D] hover:border-[#263D5B]"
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
                      className={`shrink-0 whitespace-nowrap min-h-[36px] px-3 rounded-[4px] font-display text-[11px] font-semibold uppercase tracking-[0.06em] border transition-colors ${
                        storyMode === idx
                          ? "bg-[#101D35] text-[#F8F5ED] border-[#101D35] dark:bg-[#D6B77A] dark:text-[#101D35] dark:border-[#D6B77A]"
                          : isActive
                          ? "bg-[#263D5B]/10 text-[#263D5B] border-[#263D5B]/30 dark:bg-[#D6B77A]/15 dark:text-[#D6B77A] dark:border-[#D6B77A]/40"
                          : "bg-white/80 dark:bg-[#101D35] text-[#4D5E73] dark:text-[#9EB0C7] border-[#E2DACB] dark:border-[#1F304D] hover:border-[#263D5B]"
                      }`}
                    >
                      {chapter.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right column: synchronized 4-step copy */}
            <div className="md:col-span-5">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6A2F] dark:text-[#D6B77A] mb-3 md:mb-6">
                How it works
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
                      <p className="font-mono text-[11px] tracking-[0.1em] text-[#8A6A2F] dark:text-[#D6B77A] mb-2 md:mb-3">
                        STEP {chapter.code}
                      </p>
                      <h2 className="font-display text-[clamp(1.4rem,4vw,2.2rem)] font-bold text-[#101D35] dark:text-[#F8F5ED] leading-[1.15] mb-2.5 md:mb-4">
                        {chapter.title}
                      </h2>
                      <p className="text-[14px] md:text-[15.5px] leading-[1.65] text-[#4D5E73] dark:text-[#A8B8CD] max-w-[38ch]">
                        {chapter.body}
                      </p>
                      <div className="mt-4 pt-3 md:mt-8 md:pt-5 border-t border-[#E2DACB] dark:border-[#1F304D]">
                        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-[#647488] dark:text-[#7E92AB]">
                          {chapter.metricLabel}
                        </p>
                        <p className={`font-mono text-xs md:text-sm font-medium mt-1 tabular ${chapter.accentClass}`}>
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
