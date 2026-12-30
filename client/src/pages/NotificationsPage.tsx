import React, { useState, useEffect } from "react";
import { Bell, CheckCheck, CheckCircle2, XCircle, Inbox } from "lucide-react";
import { useToast } from "../contexts/ToastContext";
import { api } from "../lib/api";
import { Notification } from "../types";
import { formatDateTime } from "../lib/utils";
import { EmptyState, Skeleton } from "../components/ui";
import { Link } from "react-router-dom";

export default function NotificationsPage() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { notifications } = await api.get<{ notifications: Notification[] }>("/notifications");
      setNotifications(notifications);
      const unread = notifications.filter((n) => !n.isRead).length;
      window.dispatchEvent(new CustomEvent("notifications-updated", { detail: { count: unread } }));
    } catch {
      toast({ title: "Failed to load notifications", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all", {});
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      window.dispatchEvent(new CustomEvent("notifications-updated", { detail: { count: 0 } }));
      toast({ title: "All notifications marked as read", variant: "success" });
    } catch {
      toast({ title: "Failed to mark as read", variant: "destructive" });
    }
  };

  const markRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`, {});
      setNotifications((prev) => {
        const next = prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
        const unread = next.filter((n) => !n.isRead).length;
        window.dispatchEvent(new CustomEvent("notifications-updated", { detail: { count: unread } }));
        return next;
      });
    } catch {
      // silent
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const renderIcon = (type: string) => {
    if (type.includes("accepted") || type.includes("completed")) {
      return <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />;
    }
    if (type.includes("rejected") || type.includes("cancelled")) {
      return <XCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />;
    }
    if (type.includes("request")) {
      return <Inbox className="w-4 h-4 text-[#0284c7] dark:text-[#38bdf8] shrink-0 mt-0.5" />;
    }
    return <Bell className="w-4 h-4 text-[#4d6075] dark:text-[#8da2b8] shrink-0 mt-0.5" />;
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto section-gutter py-10 space-y-3">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto section-gutter py-10 space-y-6">
      <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#d8e0ea] dark:border-[#1e3046]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8] mb-1.5">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            Notifications
          </h1>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#1e3a5f] dark:text-[#38bdf8] hover:underline"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will be notified when passengers request capacity or respond to your bookings."
        />
      ) : (
        <div className="bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md divide-y divide-[#e6ecf2] dark:divide-[#17283d]">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`p-5 cursor-pointer transition-colors flex items-start gap-3.5 ${
                !n.isRead
                  ? "bg-sky-50/55 dark:bg-sky-950/25 hover:bg-sky-50/80 dark:hover:bg-sky-950/35"
                  : "hover:bg-[#f9fafc] dark:hover:bg-white/[0.02]"
              }`}
            >
              {renderIcon(n.type)}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-[#0d1b2a] dark:text-[#edf2f7] text-sm">
                    {n.title}
                  </p>
                  {!n.isRead && (
                    <span className="w-2 h-2 bg-[#0ea5e9] rounded-full shrink-0 mt-1.5" />
                  )}
                </div>
                <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] mt-0.5 leading-relaxed">
                  {n.message}
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="font-mono text-[11px] text-[#7c8ea3] dark:text-[#566b82]">
                    {formatDateTime(n.createdAt)}
                  </span>
                  {n.relatedBookingId && (
                    <Link
                      to={`/bookings/${n.relatedBookingId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="m-link m-link--quiet text-xs font-medium text-[#1e3a5f] dark:text-[#38bdf8]"
                    >
                      View booking
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
