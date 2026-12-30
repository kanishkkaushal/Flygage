import React from "react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "sky" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface MotionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: Variant;
  size?: Size;
  iconRight?: React.ReactNode;
  iconLeft?: React.ReactNode;
  magnetic?: boolean;
}

const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    "bg-[#1e3a5f] text-white border border-[#1e3a5f] hover:bg-[#152b47] dark:bg-[#0ea5e9] dark:text-[#08111d] dark:border-[#0ea5e9] dark:hover:bg-[#38bdf8] [--m-btn-ink:#ffffff] dark:[--m-btn-ink:#08111d]",
  sky:
    "bg-[#0ea5e9] text-white border border-[#0ea5e9] hover:bg-[#0284c7] [--m-btn-ink:#ffffff]",
  outline:
    "bg-transparent text-[#0d1b2a] border border-[#c7d2df] hover:border-[#1e3a5f] hover:bg-[#eef3f8]/60 dark:text-[#edf2f7] dark:border-[#243852] dark:hover:border-sky-400/60 dark:hover:bg-white/5 [--m-btn-ink:#0d1b2a] dark:[--m-btn-ink:#edf2f7]",
  ghost:
    "bg-transparent text-[#4d6075] border border-transparent hover:text-[#0d1b2a] hover:bg-black/5 dark:text-[#8da2b8] dark:hover:text-[#edf2f7] dark:hover:bg-white/5 [--m-btn-ink:#4d6075] dark:[--m-btn-ink:#8da2b8] hover:[--m-btn-ink:#0d1b2a] dark:hover:[--m-btn-ink:#edf2f7]",
  danger:
    "bg-red-700 text-white border border-red-700 hover:bg-red-800 [--m-btn-ink:#ffffff]",
};

const SIZE_STYLES: Record<Size, string> = {
  sm: "min-h-[38px] px-3.5 text-xs gap-1.5 rounded-[5px]",
  md: "min-h-[44px] px-5 text-sm gap-2 rounded-[5px]",
  lg: "min-h-[50px] px-6 text-sm gap-2.5 rounded-[5px]",
};

export function MotionButton({
  label,
  variant = "primary",
  size = "md",
  iconLeft,
  iconRight,
  magnetic = false,
  className,
  ...props
}: MotionButtonProps) {
  return (
    <button
      {...props}
      data-magnetic={magnetic ? "0.2" : undefined}
      className={cn(
        "m-btn font-medium tracking-[-0.005em] whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        className
      )}
    >
      {iconLeft}
      <span className="m-btn__label" data-label={label}>
        {label}
      </span>
      {iconRight}
    </button>
  );
}
