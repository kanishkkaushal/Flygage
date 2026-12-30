import React from "react";
import { BookingStatus, ListingStatus } from "../../types";

const STATUS_CONFIG: Record<string, { label: string; dot: string; className: string }> = {
  pending: {
    label: "Pending",
    dot: "bg-amber-500",
    className:
      "bg-amber-50/90 text-amber-800 border-amber-300/70 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700/50",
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
    dot: "bg-[#0ea5e9]",
    className:
      "bg-sky-50/90 text-sky-800 border-sky-300/70 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-700/50",
  },
  cancelled: {
    label: "Cancelled",
    dot: "bg-slate-400",
    className:
      "bg-slate-100 text-slate-600 border-slate-300/70 dark:bg-slate-800/70 dark:text-slate-400 dark:border-slate-700",
  },
  active: {
    label: "Active",
    dot: "bg-emerald-600 dark:bg-emerald-400",
    className:
      "bg-emerald-50/90 text-emerald-800 border-emerald-300/70 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700/50",
  },
  paused: {
    label: "Paused",
    dot: "bg-amber-500",
    className:
      "bg-amber-50/90 text-amber-800 border-amber-300/70 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700/50",
  },
  expired: {
    label: "Expired",
    dot: "bg-slate-400",
    className:
      "bg-slate-100 text-slate-500 border-slate-300/70 dark:bg-slate-800/70 dark:text-slate-400 dark:border-slate-700",
  },
  deleted: {
    label: "Deleted",
    dot: "bg-red-600 dark:bg-red-400",
    className:
      "bg-red-50/90 text-red-700 border-red-300/70 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/50",
  },
  fully_booked: {
    label: "Full",
    dot: "bg-[#1e3a5f] dark:bg-sky-300",
    className:
      "bg-[#eef3f8] text-[#1e3a5f] border-[#c8d6e6] dark:bg-[#1e3a5f]/40 dark:text-sky-200 dark:border-sky-700/40",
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
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm font-mono text-[10px] font-medium uppercase tracking-[0.06em] border ${config.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: "lite" | "heavy" | "admin" }) {
  const styles = {
    lite: "bg-[#1e3a5f]/10 text-[#1e3a5f] border-[#1e3a5f]/20 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30",
    heavy:
      "bg-amber-500/10 text-amber-800 border-amber-700/20 dark:bg-amber-400/10 dark:text-amber-300 dark:border-amber-400/25",
    admin:
      "bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100",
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
    <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm font-mono text-[10px] font-medium uppercase tracking-[0.08em] bg-amber-50 text-amber-800 border border-amber-300/70 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700/50">
      {label}
    </span>
  );
}
