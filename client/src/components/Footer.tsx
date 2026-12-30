import React from "react";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";
import { Logo } from "./brand/Logo";

export default function Footer() {
  return (
    <footer className="bg-[#0A1324] dark:bg-[#050A14] text-[#F8F5ED] border-t border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto section-gutter py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-5">
            <Logo variant="inverted" size="md" />
            <p className="text-[#9EB0C7] text-sm leading-relaxed mt-5 max-w-[34ch]">
              Helping travelers with extra baggage share unused checked capacity on the exact same
              flight.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#D6B77A]">
              <Shield className="w-3.5 h-3.5" />
              Concept MVP · Simulated only
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#D6B77A] mb-5">
              Explore
            </h3>
            <ul className="space-y-3 text-sm text-[#B5C4D8]">
              <li>
                <Link to="/" className="m-link m-link--quiet hover:text-[#F8F5ED]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/routes" className="m-link m-link--quiet hover:text-[#F8F5ED]">
                  Sample flights
                </Link>
              </li>
              <li>
                <Link to="/calculator" className="m-link m-link--quiet hover:text-[#F8F5ED]">
                  Savings calculator
                </Link>
              </li>
              <li>
                <Link to="/safety" className="m-link m-link--quiet hover:text-[#F8F5ED]">
                  Safety &amp; terms
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#D6B77A] mb-5">
              Disclaimer
            </h3>
            <p className="text-xs text-[#8DA2BA] leading-relaxed">
              Flygage is strictly a concept validation platform. Unused baggage allowances are not
              legally transferable without explicit airline approval. Never carry unidentified
              third-party luggage.
            </p>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-[#8DA2BA]">
          <p>© {new Date().getFullYear()} Flygage · MVP Prototype</p>
          <Link to="/safety" className="hover:text-[#F8F5ED] transition-colors">
            Terms · Privacy · Safety
          </Link>
        </div>
      </div>
    </footer>
  );
}
