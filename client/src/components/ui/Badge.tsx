import React from "react";
import { BookingStatus, ListingStatus } from "../../types";

const STATUS_CONFIG: Record<string, { label: string; dot: string; className: string }> = {
  pending: {
    label: "Pending",
    dot: "bg-[#C5A059]",
    className:
      "bg-[#FBF8F1] text-[#7C5F28] border-[#E2CFA3] dark:bg-[#D6B77A]/12 dark:text-[#E8D5AD] dark:border-[#D6B77A]/35",
  },
  accepted: {
    label: "Accepted",
    dot: "bg-emerald-600 dark:bg-emerald-400",
    className:
      "bg-emerald-50/90 text-emerald-800 border-emerald-300/70 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700/50",
  },
  rejected: {
    label: "Rejected",
    dot: "bg-red-600 dark:bg-red-400",
    className:
      "bg-red-50/90 text-red-800 border-red-300/70 dark:bg-red-950/40 dark:text-red-300 dark:border-red-700/50",
  },
  completed: {
    label: "Completed",
    dot: "bg-[#263D5B] dark:bg-[#6F9AC7]",
    className:
      "bg-[#EEF2F7] text-[#263D5B] border-[#C9D6E6] dark:bg-[#263D5B]/50 dark:text-[#A9C4E2] dark:border-[#6F9AC7]/35",
  },
  cancelled: {
    label: "Cancelled",
    dot: "bg-slate-400",
    className:
      "bg-[#EFEADE]/70 text-[#5C6773] border-[#DDD5C4] dark:bg-white/5 dark:text-[#9EB0C7] dark:border-[#1F304D]",
  },
  active: {
    label: "Active",
    dot: "bg-emerald-600 dark:bg-emerald-400",
    className:
      "bg-emerald-50/90 text-emerald-800 border-emerald-300/70 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700/50",
  },
  paused: {
    label: "Paused",
    dot: "bg-[#C5A059]",
    className:
      "bg-[#FBF8F1] text-[#7C5F28] border-[#E2CFA3] dark:bg-[#D6B77A]/12 dark:text-[#E8D5AD] dark:border-[#D6B77A]/35",
  },
  expired: {
    label: "Expired",
    dot: "bg-slate-400",
    className:
      "bg-[#EFEADE]/70 text-[#5C6773] border-[#DDD5C4] dark:bg-white/5 dark:text-[#9EB0C7] dark:border-[#1F304D]",
  },
  deleted: {
    label: "Deleted",
    dot: "bg-red-600 dark:bg-red-400",
    className:
      "bg-red-50/90 text-red-700 border-red-300/70 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/50",
  },
  fully_booked: {
    label: "Full",
    dot: "bg-[#101D35] dark:bg-[#D6B77A]",
    className:
      "bg-[#EEF2F7] text-[#101D35] border-[#C9D6E6] dark:bg-[#263D5B]/50 dark:text-[#F8F5ED] dark:border-[#4D739B]/40",
  },
};

export function StatusBadge({
  status,
}: {
  status: BookingStatus | ListingStatus;
  type?: "booking" | "listing";
}) {
  const config = STATUS_CONFIG[status] || {
    label: status,
    dot: "bg-slate-400",
    className:
      "bg-[#EFEADE] text-[#4D5E73] border-[#E2DACB] dark:bg-white/5 dark:text-[#9EB0C7] dark:border-[#1F304D]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm font-mono text-[10px] font-medium uppercase tracking-[0.06em] border ${config.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

/** LITE = Aviation Blue | HEAVY = Champagne Gold */
export function RoleBadge({ role }: { role: "lite" | "heavy" | "admin" }) {
  const styles = {
    lite: "bg-[#263D5B]/10 text-[#263D5B] border-[#263D5B]/25 dark:bg-[#263D5B]/55 dark:text-[#B4CBE5] dark:border-[#6F9AC7]/35",
    heavy:
      "bg-[#D6B77A]/20 text-[#7C5F28] border-[#D6B77A]/55 dark:bg-[#D6B77A]/15 dark:text-[#E8D5AD] dark:border-[#D6B77A]/40",
    admin:
      "bg-[#101D35] text-[#F8F5ED] border-[#101D35] dark:bg-[#F8F5ED] dark:text-[#101D35] dark:border-[#F8F5ED]",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-sm font-mono text-[10px] font-medium uppercase tracking-[0.08em] border ${styles[role]}`}
    >
      {role}
    </span>
  );
}

export function DemoTag({ label = "DEMO" }: { label?: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-sm font-mono text-[10px] font-medium uppercase tracking-[0.08em] bg-[#FBF8F1] text-[#8A6A2F] border border-[#E2CFA3] dark:bg-[#D6B77A]/12 dark:text-[#E8D5AD] dark:border-[#D6B77A]/35">
      {label}
    </span>
  );
}
