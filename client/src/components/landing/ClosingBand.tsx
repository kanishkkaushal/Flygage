import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { MotionButton } from "../ui/Button";

interface ClosingBandProps {
  onGetStarted: () => void;
}

export function ClosingBand({ onGetStarted }: ClosingBandProps) {
  return (
    <section className="bg-[#101D35] dark:bg-[#070E1B] text-[#F8F5ED] border-t border-white/10">
      <div className="max-w-6xl mx-auto section-gutter py-24 sm:py-32">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#D6B77A]" aria-hidden="true" />
            <p className="font-display text-xs font-medium uppercase tracking-[0.18em] text-[#D6B77A]">
              Explore the MVP
            </p>
          </div>
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.12] text-[#F8F5ED]">
            Try Flygage with pre-loaded demo flights.
          </h2>
          <p className="mt-5 text-base leading-[1.68] text-[#B5C4D8] max-w-[48ch]">
            Switch between LITE and HEAVY accounts anytime to test listing spare capacity,
            searching flights, and managing requests.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <MotionButton
              type="button"
              variant="gold"
              size="lg"
              magnetic
              label="Create account"
              onClick={onGetStarted}
              iconRight={<ArrowRight className="w-4 h-4" />}
            />
            <Link
              to="/login"
              className="inline-flex items-center justify-center min-h-[52px] px-7 rounded-[4px] border border-white/25 text-sm font-display font-medium text-[#F8F5ED] hover:border-[#D6B77A] hover:text-[#D6B77A] transition-colors"
            >
              Demo sign in
            </Link>
          </div>
        </div>

        {/* Calm links to dedicated secondary pages */}
        <div className="mt-20 pt-10 border-t border-white/10 grid sm:grid-cols-3 gap-8">
          <Link to="/routes" className="group block">
            <p className="font-display text-sm font-semibold text-[#F8F5ED] group-hover:text-[#D6B77A] transition-colors inline-flex items-center gap-1.5">
              Sample flights
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </p>
            <p className="text-xs text-[#9EB0C7] mt-1.5 leading-relaxed">
              Browse active demo corridors and rates across major routes.
            </p>
          </Link>

          <Link to="/calculator" className="group block">
            <p className="font-display text-sm font-semibold text-[#F8F5ED] group-hover:text-[#D6B77A] transition-colors inline-flex items-center gap-1.5">
              Savings calculator
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </p>
            <p className="text-xs text-[#9EB0C7] mt-1.5 leading-relaxed">
              Estimate LITE earnings and HEAVY savings up to ₹800/kg benchmark.
            </p>
          </Link>

          <Link to="/safety" className="group block">
            <p className="font-display text-sm font-semibold text-[#F8F5ED] group-hover:text-[#D6B77A] transition-colors inline-flex items-center gap-1.5">
              Safety &amp; terms
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </p>
            <p className="text-xs text-[#9EB0C7] mt-1.5 leading-relaxed">
              Read aviation compliance notes, handover advisory, and privacy policy.
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
