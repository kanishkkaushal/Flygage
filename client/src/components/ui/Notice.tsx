import React from "react";
import { Shield, AlertTriangle } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="demo-banner flex items-start gap-3">
      <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <span className="font-mono text-[11px] uppercase tracking-wider font-semibold mr-2">
          Demo Data
        </span>
        Simulated listings and requests for experimentation only. No real baggage transfers are
        facilitated.
      </p>
    </div>
  );
}

export function SimulationNotice() {
  return (
    <div className="sim-notice flex items-start gap-3">
      <Shield className="w-4 h-4 text-[#1e3a5f] dark:text-[#38bdf8] shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <span className="font-mono text-[11px] uppercase tracking-wider font-semibold mr-2">
          Simulation Only
        </span>
        Unused baggage allowances are not legally transferable between separate passengers without
        explicit airline approval. Never carry unidentified third-party luggage.
      </p>
    </div>
  );
}
