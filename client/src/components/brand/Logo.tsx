import React from "react";
import { Plane } from "lucide-react";

interface LogoProps {
  variant?: "default" | "inverted";
  size?: "sm" | "md";
}

export function Logo({ variant = "default", size = "md" }: LogoProps) {
  const iconBox =
    size === "sm"
      ? "w-7 h-7 rounded-[5px]"
      : "w-8 h-8 rounded-[6px]";
  const iconSize = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  const textSize = size === "sm" ? "text-base" : "text-[17px]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconBox} inline-flex items-center justify-center shrink-0 transition-colors ${
          variant === "inverted"
            ? "bg-white/15 border border-white/20 text-white"
            : "bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white"
        }`}
      >
        <Plane className={`${iconSize} -rotate-45`} strokeWidth={2} />
      </span>
      <span
        className={`font-display font-bold tracking-tight leading-none ${textSize} ${
          variant === "inverted"
            ? "text-white"
            : "text-[#1e3a5f] dark:text-[#edf2f7]"
        }`}
      >
        Flygage
      </span>
    </span>
  );
}
