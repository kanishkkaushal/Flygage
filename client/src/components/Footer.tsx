import React from "react";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";
import { Logo } from "./brand/Logo";

export default function Footer() {
  return (
    <footer className="bg-[#0f2239] dark:bg-[#050b14] text-[#edf2f7] border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto section-gutter py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Logo variant="inverted" />
            <p className="text-slate-300 text-sm leading-relaxed mt-4 max-w-[34ch]">
              Unused checked baggage matched cleanly on the same flight. Built as a concept
              validation MVP.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-amber-300">
              <Shield className="w-3.5 h-3.5" />
              Simulated transactions only
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-slate-400 mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/" className="m-link m-link--quiet hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/register" className="m-link m-link--quiet hover:text-white">
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/login" className="m-link m-link--quiet hover:text-white">
                  Demo sign in
                </Link>
              </li>
              <li>
                <Link to="/safety" className="m-link m-link--quiet hover:text-white">
                  Safety &amp; terms
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.1em] text-slate-400 mb-4">
              Disclaimer
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Flygage is strictly a peer-to-peer matching concept. Unused baggage allowances are
              not legally transferable without airline approval. Never carry unidentified
              third-party luggage. Use entirely at your own risk.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} Flygage · MVP Prototype</p>
          <Link to="/safety" className="hover:text-white transition-colors">
            Terms · Privacy · Safety
          </Link>
        </div>
      </div>
    </footer>
  );
}
