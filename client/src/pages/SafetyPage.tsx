import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SECTIONS = [
  {
    code: "01",
    title: "Platform disclaimer",
    paragraphs: [
      "Flygage is strictly a peer-to-peer concept connecting passengers traveling on the same flight.",
      "Zero liability: the platform is not responsible for lost items, stolen property, prohibited substances, excess baggage penalties, or disputes between users. Any interaction is strictly at your own risk.",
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
    <div className="bg-[#F8F5ED] dark:bg-[#0A1324]">
      <div className="max-w-4xl mx-auto section-gutter py-16 sm:py-24">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-[#4D5E73] dark:text-[#9EB0C7] hover:text-[#101D35] dark:hover:text-[#F8F5ED] mb-12 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <header className="pb-12 border-b border-[#101D35]/15 dark:border-white/15">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6A2F] dark:text-[#D6B77A] mb-3">
            Governance &amp; Disclosures
          </p>
          <h1 className="font-display text-[clamp(2.1rem,4.5vw,3.3rem)] font-bold text-[#101D35] dark:text-[#F8F5ED] leading-[1.06]">
            Safety, terms &amp; privacy
          </h1>
          <p className="text-base text-[#4D5E73] dark:text-[#A8B8CD] mt-4 max-w-[54ch] leading-relaxed">
            Clear operating boundaries for Flygage&rsquo;s marketplace simulation.
          </p>
        </header>

        <div className="divide-y divide-[#E2DACB] dark:divide-[#1F304D]">
          {SECTIONS.map((sec) => (
            <section key={sec.code} className="py-12 grid md:grid-cols-12 gap-5 md:gap-10">
              <div className="md:col-span-4">
                <span className="font-mono text-[11px] text-[#8A6A2F] dark:text-[#D6B77A] block mb-1.5">
                  {sec.code}
                </span>
                <h2 className="font-display text-lg font-semibold text-[#101D35] dark:text-[#F8F5ED] leading-snug">
                  {sec.title}
                </h2>
              </div>

              <div className="md:col-span-8 space-y-3.5 text-sm leading-[1.72] text-[#4D5E73] dark:text-[#A8B8CD]">
                {sec.paragraphs?.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {sec.bullets && (
                  <ul className="space-y-2.5 list-disc pl-4 marker:text-[#C5A059] dark:marker:text-[#D6B77A]">
                    {sec.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-[#E2DACB] dark:border-[#1F304D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7]">
            By using this simulation, you acknowledge these terms.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-[4px] bg-[#101D35] dark:bg-[#D6B77A] text-[#F8F5ED] dark:text-[#101D35] text-sm font-display font-semibold hover:bg-[#1A2D4F] dark:hover:bg-[#DEC48E] transition-colors"
          >
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
