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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-[#08111d]/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="relative bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] shadow-2xl max-w-md w-full p-6 my-auto animate-fade-in">
        <h3
          id="confirm-dialog-title"
          className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mb-2"
        >
          {title}
        </h3>
        <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] mb-6 leading-relaxed">
          {description}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 min-h-[42px] py-2 px-4 rounded-[5px] border border-[#cbd5e1] dark:border-[#243852] text-sm font-medium text-[#0d1b2a] dark:text-[#edf2f7] hover:bg-[#f4f6f9] dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 min-h-[42px] py-2 px-4 rounded-[5px] text-sm font-medium text-white transition-colors ${
              confirmVariant === "danger"
                ? "bg-red-700 hover:bg-red-800"
                : "bg-[#1e3a5f] hover:bg-[#152b47] dark:bg-[#0ea5e9] dark:text-[#08111d] dark:hover:bg-[#38bdf8]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
