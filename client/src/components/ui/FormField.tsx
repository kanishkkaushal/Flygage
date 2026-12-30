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
      <label className="block font-display text-xs font-medium text-[#263D5B] dark:text-[#C8D6E8] mb-1.5">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] mt-1">{hint}</p>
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
  "w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0A1324] border rounded-[4px] text-base sm:text-sm text-[#101D35] dark:text-[#F8F5ED] placeholder:text-[#7E8C9E] dark:placeholder:text-[#5F738C] transition-colors focus:outline-none focus:border-[#263D5B] dark:focus:border-[#D6B77A] focus:ring-2 focus:ring-[#263D5B]/15 dark:focus:ring-[#D6B77A]/20";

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
          : "border-[#D6CEBF] dark:border-[#243958]",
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
          : "border-[#D6CEBF] dark:border-[#243958]",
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
        "min-h-[92px] resize-none",
        error
          ? "border-red-500 bg-red-50/40 dark:bg-red-950/20"
          : "border-[#D6CEBF] dark:border-[#243958]",
        className
      )}
    />
  );
}
