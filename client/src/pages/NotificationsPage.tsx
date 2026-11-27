import React, { useState, useEffect } from "react";
import { Bell, CheckCheck } from "lucide-react";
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

  useEffect(() => { load(); }, []);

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
        const next = prev.map((n) => n.id === id ? { ...n, isRead: true } : n);
        const unread = next.filter((n) => !n.isRead).length;
        window.dispatchEvent(new CustomEvent("notifications-updated", { detail: { count: unread } }));
        return next;
      });
    } catch { }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: string) => {
    if (type.includes("accepted") || type.includes("completed")) return "✅";
    if (type.includes("rejected") || type.includes("cancelled")) return "❌";
    if (type.includes("request")) return "📬";
    return "🔔";
  };

  if (loading) return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-3">
      {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Notifications
          </h1>
          {unreadCount > 0 && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-sm font-medium text-[#1e3a5f] dark:text-sky-400 hover:underline"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You'll be notified when HEAVY users request your capacity, or when your booking requests get a response."
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`rounded-xl border p-4 cursor-pointer transition-all hover:shadow-sm ${!n.isRead
                ? "border-sky-300 dark:border-sky-800/80 bg-sky-50/60 dark:bg-sky-950/40"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl shrink-0">{getIcon(n.type)}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">{n.title}</p>
                    {!n.isRead && <span className="w-2 h-2 bg-sky-500 rounded-full shrink-0 mt-1.5" />}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{formatDateTime(n.createdAt)}</p>
                  {n.relatedBookingId && (
                    <Link
                      to={`/bookings/${n.relatedBookingId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs text-[#1e3a5f] dark:text-sky-400 font-medium hover:underline mt-1 inline-block"
                    >
                      View booking →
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
