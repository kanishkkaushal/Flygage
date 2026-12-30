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
        "bg-white dark:bg-[#101D35] border border-[#E2DACB] dark:border-[#1F304D] rounded-md",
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
    navy: "text-[#101D35] dark:text-[#F8F5ED]",
    sky: "text-[#263D5B] dark:text-[#7DA0C3]",
    green: "text-emerald-700 dark:text-emerald-400",
    amber: "text-[#8A6A2F] dark:text-[#D6B77A]",
    purple: "text-[#263D5B] dark:text-[#D6B77A]",
  };

  return (
    <div className="bg-white dark:bg-[#101D35] border border-[#E2DACB] dark:border-[#1F304D] rounded-md p-6 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
          {label}
        </p>
        <Icon className={`w-4 h-4 shrink-0 ${accentMap[color]}`} />
      </div>
      <div>
        <p className="font-display text-3xl font-semibold text-[#101D35] dark:text-[#F8F5ED] tabular leading-none">
          {value}
        </p>
        {subtext && (
          <p className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] mt-2">
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
}
