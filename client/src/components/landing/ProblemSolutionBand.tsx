import React from "react";

export function ProblemSolutionBand() {
  return (
    <section className="bg-white dark:bg-[#0E192D] border-b border-[#E2DACB] dark:border-[#1F304D]">
      <div className="max-w-6xl mx-auto section-gutter py-24 sm:py-32">
        <div className="grid md:grid-cols-2 gap-16 md:gap-20 items-start">
          {/* Problem */}
          <div className="space-y-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6A2F] dark:text-[#D6B77A]">
              The problem
            </p>
            <h2
              data-split
              className="font-display text-[clamp(1.65rem,2.8vw,2.25rem)] font-semibold text-[#101D35] dark:text-[#F8F5ED] leading-[1.2]"
            >
              Extra weight at the counter gets expensive fast.
            </h2>
            <p className="text-[15px] sm:text-base leading-[1.72] text-[#4D5E73] dark:text-[#A8B8CD] max-w-[44ch]">
              Airlines can charge up to{" "}
              <strong className="font-semibold text-[#101D35] dark:text-[#F8F5ED]">
                ₹800 per kg
              </strong>{" "}
              for excess baggage. Yet on the very same flight, dozens of travelers pack only a
              few kilos and leave most of their paid checked allowance empty.
            </p>
          </div>

          {/* Solution */}
          <div className="space-y-5 md:border-l md:border-[#E2DACB] md:dark:border-[#1F304D] md:pl-16">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#263D5B] dark:text-[#7DA0C3]">
              The solution
            </p>
            <h2
              data-split
              className="font-display text-[clamp(1.65rem,2.8vw,2.25rem)] font-semibold text-[#101D35] dark:text-[#F8F5ED] leading-[1.2]"
            >
              Two travelers on the same flight share what is already paid for.
            </h2>
            <p className="text-[15px] sm:text-base leading-[1.72] text-[#4D5E73] dark:text-[#A8B8CD] max-w-[44ch]">
              Flygage matches{" "}
              <span className="font-semibold text-[#263D5B] dark:text-[#8FB4DB]">LITE</span>{" "}
              passengers who list unused capacity with{" "}
              <span className="font-semibold text-[#8A6A2F] dark:text-[#D6B77A]">HEAVY</span>{" "}
              passengers carrying extra weight—matched strictly by flight number and date.
            </p>
          </div>
        </div>

        {/* Minimal calm role legend rule */}
        <div className="mt-20 pt-10 border-t border-[#EAE3D5] dark:border-[#1F304D] grid sm:grid-cols-2 gap-10">
          <div className="flex items-start gap-4">
            <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-[#263D5B] dark:bg-[#6F9AC7] shrink-0" />
            <div>
              <p className="font-display text-sm font-semibold text-[#263D5B] dark:text-[#8FB4DB]">
                LITE · Has unused capacity
              </p>
              <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] mt-1 leading-relaxed max-w-[42ch]">
                Set your own rate per kg (up to ₹500/kg) and offset the cost of your ticket.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-[#D6B77A] shrink-0" />
            <div>
              <p className="font-display text-sm font-semibold text-[#8A6A2F] dark:text-[#D6B77A]">
                HEAVY · Needs extra baggage weight
              </p>
              <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] mt-1 leading-relaxed max-w-[42ch]">
                Find verified spare capacity on your flight and avoid steep airport penalties.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
