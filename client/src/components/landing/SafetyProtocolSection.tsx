import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { MotionButton } from "../ui/Button";

const SAFETY_ITEMS = [
  {
    q: "Is Flygage facilitating real baggage transfers right now?",
    a: "No. This application is an MVP simulation created strictly for concept validation. Unused baggage allowances are not legally transferable between separate passengers without explicit airline approval.",
  },
  {
    q: "Where is a handover advised if airlines ever permit it?",
    a: "Only in the public departures concourse after first terminal security entry and before the airline check-in counter, with both passengers inspecting contents together and walking to tagging together.",
  },
  {
    q: "What sensitive data does the platform store?",
    a: "Only basic account fields: name, email, and bcrypt-hashed password. Flygage intentionally avoids collecting PNR numbers, passport identifiers, ticket screenshots, or payment card details.",
  },
];

interface SafetyProtocolSectionProps {
  onGetStarted: () => void;
}

export function SafetyProtocolSection({ onGetStarted }: SafetyProtocolSectionProps) {
  return (
    <section className="bg-[#f4f6f9] dark:bg-[#08111d] border-t border-[#d8e0ea] dark:border-[#1e3046]">
      <div className="max-w-7xl mx-auto section-gutter py-20 sm:py-28">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-16">
          {/* Left: Closing CTA */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#4d6075] dark:text-[#8da2b8] mb-3">
              Explore the simulation
            </p>
            <h2 className="font-display text-[clamp(2rem,3.5vw,3rem)] font-semibold text-[#0d1b2a] dark:text-[#edf2f7] leading-[1.06] mb-5">
              Ready to test both sides of a flight?
            </h2>
            <p className="text-sm leading-relaxed text-[#4d6075] dark:text-[#8da2b8] mb-8 max-w-[40ch]">
              Sign in with a pre-seeded LITE, HEAVY, or Admin demo account, or create your own
              sandbox profile.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <MotionButton
                type="button"
                variant="primary"
                size="lg"
                magnetic
                label="Create account"
                onClick={onGetStarted}
                iconRight={<ArrowRight className="w-4 h-4" />}
              />
              <Link
                to="/login"
                className="inline-flex items-center min-h-[50px] px-5 rounded-[5px] border border-[#cbd5e1] dark:border-[#243852] text-sm font-medium text-[#0d1b2a] dark:text-[#edf2f7] hover:border-[#1e3a5f] dark:hover:border-sky-400/60 transition-colors"
              >
                Use demo login
              </Link>
            </div>
            <p className="mt-5 font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8] leading-relaxed">
              arjun@demo.com · deepa@demo.com · admin@liteheavy.com
            </p>
          </div>

          {/* Right: Native smooth accordions (.m-acc) */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between pb-4 border-b border-[#0d1b2a]/15 dark:border-white/15">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8]">
                Safety &amp; Legal Protocol
              </span>
              <Link
                to="/safety"
                className="m-link m-link--quiet text-xs font-medium text-[#1e3a5f] dark:text-[#38bdf8]"
              >
                Read full terms
              </Link>
            </div>

            <div className="divide-y divide-[#d8e0ea] dark:divide-[#1e3046] border-b border-[#d8e0ea] dark:border-[#1e3046]">
              {SAFETY_ITEMS.map((item) => (
                <details key={item.q} className="m-acc py-5 group">
                  <summary className="font-display text-base sm:text-lg font-medium text-[#0d1b2a] dark:text-[#edf2f7] pr-2">
                    {item.q}
                  </summary>
                  <p className="pt-3 text-sm leading-relaxed text-[#4d6075] dark:text-[#8da2b8] max-w-[60ch]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
