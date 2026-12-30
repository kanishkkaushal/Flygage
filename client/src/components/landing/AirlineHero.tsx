import React from "react";
import { ArrowRight } from "lucide-react";
import { MotionButton } from "../ui/Button";

interface AirlineHeroProps {
  onHeavy: () => void;
  onLite: () => void;
}

export function AirlineHero({ onHeavy, onLite }: AirlineHeroProps) {
  return (
    <section className="relative overflow-x-clip border-b border-[#E2DACB] dark:border-[#1F304D] bg-[#F8F5ED] dark:bg-[#0A1324]">
      {/* Subtle atmospheric horizon curve inspired by the Flygage brand identity */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 640"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.55] dark:opacity-[0.35]"
      >
        <defs>
          <linearGradient id="fg-horizon-arc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#263D5B" stopOpacity="0.08" />
            <stop offset="65%" stopColor="#263D5B" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#D6B77A" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path
          d="M840,-40 C1020,160 1240,260 1520,310 L1520,-40 Z"
          fill="url(#fg-horizon-arc)"
        />
        <path
          d="M720,660 C980,440 1210,330 1500,275"
          fill="none"
          stroke="#D6B77A"
          strokeWidth="1.25"
          strokeOpacity="0.45"
        />
      </svg>

      <div className="relative max-w-6xl mx-auto section-gutter pt-24 pb-28 sm:pt-32 sm:pb-36 lg:pt-36 lg:pb-40">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-7">
            <span className="h-px w-8 bg-[#D6B77A]" aria-hidden="true" />
            <p className="font-display text-xs font-medium uppercase tracking-[0.18em] text-[#8A6A2F] dark:text-[#D6B77A]">
              Extra baggage capacity marketplace
            </p>
          </div>

          <h1
            data-hero-text
            className="font-display text-[clamp(2.6rem,6vw,4.75rem)] font-bold text-[#101D35] dark:text-[#F8F5ED] leading-[1.06] tracking-[-0.03em] [text-wrap:balance]"
          >
            Pay less for extra baggage.
          </h1>

          <p className="mt-7 text-[clamp(1.05rem,1.45vw,1.22rem)] leading-[1.68] text-[#4D5E73] dark:text-[#A8B8CD] max-w-[52ch]">
            Connect with a traveler flying light on your exact flight and use their spare checked
            baggage capacity—instead of paying steep airline excess fees.
          </p>

          <div className="mt-11 flex flex-col sm:flex-row sm:items-center gap-4">
            <MotionButton
              type="button"
              variant="gold"
              size="lg"
              magnetic
              label="I have extra baggage"
              onClick={onHeavy}
              iconRight={<ArrowRight className="w-4 h-4" />}
            />
            <MotionButton
              type="button"
              variant="blue"
              size="lg"
              label="List unused capacity"
              onClick={onLite}
            />
          </div>

          <p className="mt-8 text-xs text-[#647488] dark:text-[#7E92AB]">
            Concept MVP · All listings and bookings on this prototype are simulations.
          </p>
        </div>
      </div>
    </section>
  );
}
