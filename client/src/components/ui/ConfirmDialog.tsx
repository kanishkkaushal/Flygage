import React from "react";
import { useMotionScrollLock } from "../../motion/useMotion";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useMotionScrollLock(open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-[#0A1324]/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="relative bg-white dark:bg-[#101D35] rounded-md border border-[#E2DACB] dark:border-[#1F304D] shadow-2xl max-w-md w-full p-6 my-auto animate-fade-in">
        <h3
          id="confirm-dialog-title"
          className="font-display text-lg font-semibold text-[#101D35] dark:text-[#F8F5ED] mb-2"
        >
          {title}
        </h3>
        <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] mb-6 leading-relaxed">
          {description}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 min-h-[42px] py-2 px-4 rounded-[4px] border border-[#D6CEBF] dark:border-[#243958] text-sm font-medium text-[#101D35] dark:text-[#F8F5ED] hover:bg-[#F8F5ED] dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 min-h-[42px] py-2 px-4 rounded-[4px] text-sm font-display font-semibold transition-colors ${
              confirmVariant === "danger"
                ? "bg-red-700 hover:bg-red-800 text-white"
                : "bg-[#101D35] hover:bg-[#1A2D4F] text-[#F8F5ED] dark:bg-[#D6B77A] dark:text-[#101D35] dark:hover:bg-[#DEC48E]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
