import React from "react";
import { cn } from "../../lib/utils";

export function Surface({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md",
        className
      )}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  color = "navy",
  subtext,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: "navy" | "sky" | "green" | "amber" | "purple";
  subtext?: string;
}) {
  const accentMap = {
    navy: "text-[#1e3a5f] dark:text-sky-300",
    sky: "text-[#0284c7] dark:text-[#38bdf8]",
    green: "text-emerald-700 dark:text-emerald-400",
    amber: "text-amber-700 dark:text-amber-400",
    purple: "text-[#1e3a5f] dark:text-sky-200",
  };

  return (
    <div className="bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#4d6075] dark:text-[#8da2b8]">
          {label}
        </p>
        <Icon className={`w-4 h-4 shrink-0 ${accentMap[color]}`} />
      </div>
      <div>
        <p className="font-display text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7] tabular leading-none">
          {value}
        </p>
        {subtext && (
          <p className="text-xs text-[#4d6075] dark:text-[#8da2b8] mt-1.5">
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
}
