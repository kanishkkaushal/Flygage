import React from "react";
import { cn } from "../../lib/utils";

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function Field({ label, error, hint, children }: FieldProps) {
  return (
    <div>
      <label className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#4d6075] dark:text-[#8da2b8] mb-1.5">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-[#4d6075] dark:text-[#8da2b8] mt-1">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-700 dark:text-red-400 mt-1" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const controlBase =
  "w-full min-h-[42px] px-3.5 py-2.5 bg-white dark:bg-[#08111d] border rounded-[5px] text-base sm:text-sm text-[#0d1b2a] dark:text-[#edf2f7] placeholder:text-[#7c8ea3] dark:placeholder:text-[#566b82] transition-colors focus:outline-none focus:border-[#0ea5e9] dark:focus:border-[#38bdf8] focus:ring-2 focus:ring-[#0ea5e9]/20";

export function Input({
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <input
      {...props}
      className={cn(
        controlBase,
        error
          ? "border-red-500 bg-red-50/40 dark:bg-red-950/20"
          : "border-[#cbd5e1] dark:border-[#243852]",
        className
      )}
    />
  );
}

export function Select({
  error,
  children,
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
  return (
    <select
      {...props}
      className={cn(
        controlBase,
        error
          ? "border-red-500 bg-red-50/40 dark:bg-red-950/20"
          : "border-[#cbd5e1] dark:border-[#243852]",
        className
      )}
    >
      {children}
    </select>
  );
}

export function Textarea({
  error,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
  return (
    <textarea
      {...props}
      className={cn(
        controlBase,
        "min-h-[88px] resize-none",
        error
          ? "border-red-500 bg-red-50/40 dark:bg-red-950/20"
          : "border-[#cbd5e1] dark:border-[#243852]",
        className
      )}
    />
  );
}
