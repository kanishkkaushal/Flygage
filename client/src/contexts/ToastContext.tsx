import React, { createContext, useContext, useState, useCallback } from "react";
import { X } from "lucide-react";

interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive" | "success";
}

interface ToastContextType {
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback(
    ({ title, description, variant = "default" }: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function ToastContainer({
  toasts,
  dismiss,
}: {
  toasts: Toast[];
  dismiss: (id: string) => void;
}) {
  if (!toasts.length) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto animate-fade-in flex items-start gap-3 rounded-md p-4 shadow-lg border text-sm ${
            t.variant === "destructive"
              ? "bg-white dark:bg-[#101D35] border-red-400/70 text-[#101D35] dark:text-[#F8F5ED]"
              : t.variant === "success"
              ? "bg-white dark:bg-[#101D35] border-emerald-500/70 text-[#101D35] dark:text-[#F8F5ED]"
              : "bg-white dark:bg-[#101D35] border-[#E2DACB] dark:border-[#1F304D] text-[#101D35] dark:text-[#F8F5ED]"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${
              t.variant === "destructive"
                ? "bg-red-600"
                : t.variant === "success"
                ? "bg-emerald-600 dark:bg-emerald-400"
                : "bg-[#D6B77A]"
            }`}
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium leading-tight">{t.title}</p>
            {t.description && (
              <p className="mt-1 text-xs text-[#4D5E73] dark:text-[#9EB0C7]">
                {t.description}
              </p>
            )}
          </div>
          <button
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="shrink-0 text-[#7c8ea3] hover:text-[#101D35] dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
