import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { SavingsCalculator } from "../components/landing/SavingsCalculator";

export default function CalculatorPage() {
  return (
    <div className="bg-[#F8F5ED] dark:bg-[#0A1324] min-h-[70svh]">
      <div className="max-w-6xl mx-auto section-gutter pt-16 sm:pt-20 pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-[#4D5E73] dark:text-[#9EB0C7] hover:text-[#101D35] dark:hover:text-[#F8F5ED] mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <header className="pb-8 border-b border-[#E2DACB] dark:border-[#1F304D]">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6A2F] dark:text-[#D6B77A] mb-3">
            Estimator
          </p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.1rem)] font-bold text-[#101D35] dark:text-[#F8F5ED] leading-[1.08]">
            Calculate your capacity split
          </h1>
          <p className="mt-4 text-base text-[#4D5E73] dark:text-[#A8B8CD] max-w-[52ch] leading-relaxed">
            Compare what a LITE traveler earns and what a HEAVY traveler saves against an
            illustrative ₹800/kg airline excess fee.
          </p>
        </header>
      </div>

      <SavingsCalculator />
    </div>
  );
}
