import React from "react";
import { Link } from "react-router-dom";
import { Plane, Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1e3a5f] dark:bg-slate-900 border-t border-slate-200/10 dark:border-slate-800 text-white mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-white/10 dark:bg-sky-500/20 rounded-lg flex items-center justify-center">
                <Plane className="w-4 h-4 text-white dark:text-sky-400 transform -rotate-45" />
              </div>
              <span className="font-bold text-lg">Flygage</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              Your unused baggage. Someone else's savings.
            </p>
            <div className="mt-3 flex items-center gap-1.5 text-amber-300 text-xs">
              <Shield className="w-3.5 h-3.5" />
              <span>MVP — Simulated transactions only</span>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-300 mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Get Started</Link></li>
              <li><Link to="/safety" className="hover:text-white transition-colors">Safety & Terms</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-300 mb-3">Disclaimer & T&C</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Flygage is strictly a P2P matching platform. The platform is not responsible for any wrongdoing or luggage contents — use entirely at your own risk. Luggage exchange should only take place after airport security entry and before check-in.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2024 Flygage. All rights reserved. MVP Prototype.</p>
          <Link to="/safety" className="hover:text-white transition-colors">
            Terms · Privacy · Safety
          </Link>
        </div>
      </div>
    </footer>
  );
}
