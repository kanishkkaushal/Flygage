import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SECTIONS = [
  {
    code: "01",
    title: "Platform disclaimer: use at your own risk",
    paragraphs: [
      "Flygage is strictly a peer-to-peer (P2P) matching concept connecting passengers traveling on the same flight.",
      "Zero liability: the platform is not responsible for lost items, stolen property, prohibited substances, excess baggage penalties, or disputes between users. Any interaction or exchange is strictly at your own risk.",
      "Direct settlement: Flygage does not process, hold, or guarantee payments. Any simulated amount represents a direct peer agreement.",
    ],
  },
  {
    code: "02",
    title: "Airport handover advisory",
    bullets: [
      "Meet only in the public departures concourse after first terminal security entry and before airline check-in.",
      "Both passengers should walk to the check-in counter together and remain present during baggage tagging.",
      "Inspect contents openly together before check-in. Never accept sealed packages, lithium batteries in checked bags, or unidentified items.",
      "Always follow airline staff and DGCA aviation security instructions immediately.",
    ],
  },
  {
    code: "03",
    title: "Terms of simulation",
    bullets: [
      "This application is an MVP built solely for concept validation and marketplace experimentation.",
      "All listed capacity, requests, and transaction summaries are simulations with no legal or financial effect.",
      "Demo accounts and flights are explicitly labeled and do not represent real passengers.",
    ],
  },
  {
    code: "04",
    title: "Privacy & minimal data",
    bullets: [
      "Collects only full name, email, and bcrypt-hashed password for account access.",
      "Intentionally avoids collecting PNR numbers, passport identifiers, ticket screenshots, or card numbers.",
      "Sessions use server-side HttpOnly cookies. No data is sold to third parties.",
    ],
  },
  {
    code: "05",
    title: "Airline policy compliance",
    paragraphs: [
      "All airline baggage policies in the database default to UNKNOWN until formally verified in writing. No airline currently endorses or authorizes Flygage.",
      "Any future production deployment would require explicit carrier approval prior to enabling real listings.",
    ],
  },
];

export default function SafetyPage() {
  return (
    <div className="max-w-4xl mx-auto section-gutter py-14 sm:py-20">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-[#4d6075] dark:text-[#8da2b8] hover:text-[#0d1b2a] dark:hover:text-[#edf2f7] mb-10 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home
      </Link>

      <header className="pb-10 border-b border-[#0d1b2a]/15 dark:border-white/15">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#4d6075] dark:text-[#8da2b8] mb-3">
          Governance &amp; Disclosures
        </p>
        <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] font-semibold text-[#0d1b2a] dark:text-[#edf2f7] leading-[1.04]">
          Safety, terms &amp; privacy
        </h1>
        <p className="text-base text-[#4d6075] dark:text-[#8da2b8] mt-4 max-w-[54ch] leading-relaxed">
          Clear operating boundaries for Flygage&rsquo;s marketplace simulation.
        </p>
      </header>

      <div className="divide-y divide-[#d8e0ea] dark:divide-[#1e3046]">
        {SECTIONS.map((sec) => (
          <section key={sec.code} className="py-10 grid md:grid-cols-12 gap-4 md:gap-8">
            <div className="md:col-span-4">
              <span className="font-mono text-[11px] text-[#0284c7] dark:text-[#38bdf8] block mb-1">
                {sec.code}
              </span>
              <h2 className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7] leading-snug">
                {sec.title}
              </h2>
            </div>

            <div className="md:col-span-8 space-y-3 text-sm leading-[1.7] text-[#4d6075] dark:text-[#8da2b8]">
              {sec.paragraphs?.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {sec.bullets && (
                <ul className="space-y-2.5 list-disc pl-4 marker:text-[#0ea5e9]">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 pt-8 border-t border-[#d8e0ea] dark:border-[#1e3046] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#4d6075] dark:text-[#8da2b8]">
          By using this simulation, you acknowledge these terms.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[5px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
