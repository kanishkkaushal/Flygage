import React from "react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "blue" | "gold" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface MotionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: Variant;
  size?: Size;
  iconRight?: React.ReactNode;
  iconLeft?: React.ReactNode;
  magnetic?: boolean;
}

// Explicit hex values for --m-btn-ink (never currentColor) so rolling labels remain crisp.
const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    "bg-[#101D35] text-[#F8F5ED] border border-[#101D35] hover:bg-[#1A2D4F] dark:bg-[#F8F5ED] dark:text-[#101D35] dark:border-[#F8F5ED] dark:hover:bg-[#EFEADE] [--m-btn-ink:#F8F5ED] dark:[--m-btn-ink:#101D35]",
  blue:
    "bg-[#263D5B] text-[#F8F5ED] border border-[#263D5B] hover:bg-[#1E324D] dark:bg-[#3A608F] dark:text-[#F8F5ED] dark:border-[#3A608F] dark:hover:bg-[#4972A5] [--m-btn-ink:#F8F5ED]",
  gold:
    "bg-[#D6B77A] text-[#101D35] border border-[#D6B77A] hover:bg-[#DEC48E] [--m-btn-ink:#101D35]",
  outline:
    "bg-transparent text-[#101D35] border border-[#C9C1B1] hover:border-[#101D35] hover:bg-[#101D35]/[0.04] dark:text-[#F8F5ED] dark:border-[#2C4263] dark:hover:border-[#D6B77A] dark:hover:bg-white/[0.04] [--m-btn-ink:#101D35] dark:[--m-btn-ink:#F8F5ED]",
  ghost:
    "bg-transparent text-[#4D5E73] border border-transparent hover:text-[#101D35] hover:bg-black/5 dark:text-[#9EB0C7] dark:hover:text-[#F8F5ED] dark:hover:bg-white/5 [--m-btn-ink:#4D5E73] dark:[--m-btn-ink:#9EB0C7] hover:[--m-btn-ink:#101D35] dark:hover:[--m-btn-ink:#F8F5ED]",
  danger:
    "bg-red-700 text-white border border-red-700 hover:bg-red-800 [--m-btn-ink:#FFFFFF]",
};

const SIZE_STYLES: Record<Size, string> = {
  sm: "min-h-[38px] px-4 text-xs gap-1.5 rounded-[4px]",
  md: "min-h-[46px] px-5 text-sm gap-2 rounded-[4px]",
  lg: "min-h-[52px] px-7 text-sm gap-2.5 rounded-[4px]",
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
      data-magnetic={magnetic ? "0.18" : undefined}
      className={cn(
        "m-btn font-display font-semibold tracking-[0.005em] whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none",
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
