import React, { useState } from "react";
import { Shield, Phone } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../lib/api";
import { formatDate, formatRating, getInitials } from "../lib/utils";
import { RoleBadge, DemoTag, Input, MotionButton } from "../components/ui";

export default function ProfilePage() {
  const { user, updateUser, switchRole } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.fullName || "");
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const handleSave = async () => {
    if (!name.trim() || name.trim().length < 2) {
      toast({ title: "Name must be at least 2 characters", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { user: updated } = await api.patch<{ user: any }>("/auth/profile", {
        fullName: name.trim(),
      });
      updateUser(updated);
      setEditing(false);
      toast({ title: "Profile updated", variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to update profile", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhone = async () => {
    setLoading(true);
    try {
      await api.post("/auth/verify-phone", {});
      updateUser({ ...user, phoneVerified: true });
      toast({ title: "Phone verified (mock)", variant: "success" });
    } catch {
      toast({ title: "Verification failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchRole = async (role: "lite" | "heavy") => {
    if (role === user.role) return;
    setLoading(true);
    try {
      await switchRole(role);
      toast({ title: `Switched to ${role.toUpperCase()}`, variant: "success" });
    } catch {
      toast({ title: "Failed to switch role", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto section-gutter py-10 space-y-6">
      <div className="pb-6 border-b border-[#d8e0ea] dark:border-[#1e3046]">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8] mb-1.5">
          Passenger manifest
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
          My profile
        </h1>
      </div>

      {/* Identity card */}
      <section className="bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md p-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-md bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] flex items-center justify-center font-mono text-xl font-semibold shrink-0">
            {getInitials(user.fullName)}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            {editing ? (
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
            ) : (
              <h2 className="font-display text-xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
                {user.fullName}
              </h2>
            )}
            <p className="font-mono text-xs text-[#4d6075] dark:text-[#8da2b8]">{user.email}</p>
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <RoleBadge role={user.role} />
              {user.phoneVerified && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <Shield className="w-3 h-3" /> Verified
                </span>
              )}
              {user.isDemo && <DemoTag />}
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-2.5">
          {editing ? (
            <>
              <MotionButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(false);
                  setName(user.fullName);
                }}
                label="Cancel"
              />
              <MotionButton
                type="button"
                variant="primary"
                size="sm"
                disabled={loading}
                onClick={handleSave}
                label={loading ? "Saving..." : "Save changes"}
              />
            </>
          ) : (
            <MotionButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing(true)}
              label="Edit name"
            />
          )}
        </div>
      </section>

      {/* Metrics row */}
      <div className="grid grid-cols-3 bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md divide-x divide-[#e6ecf2] dark:divide-[#17283d] tabular">
        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
            Rating
          </p>
          <p className="font-display text-2xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mt-1">
            {formatRating(user.rating)}
          </p>
        </div>
        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
            Reviews
          </p>
          <p className="font-display text-2xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mt-1">
            {user.ratingCount}
          </p>
        </div>
        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
            Joined
          </p>
          <p className="font-mono text-xs font-medium text-[#0d1b2a] dark:text-[#edf2f7] mt-2">
            {formatDate(user.createdAt)}
          </p>
        </div>
      </div>

      {/* Verification */}
      {!user.phoneVerified && (
        <section className="bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#4d6075] dark:text-[#8da2b8]" />
            <div>
              <p className="text-sm font-medium text-[#0d1b2a] dark:text-[#edf2f7]">
                Phone verification
              </p>
              <p className="text-xs text-[#4d6075] dark:text-[#8da2b8]">
                Mock verification for the sandbox
              </p>
            </div>
          </div>
          <MotionButton
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={handleVerifyPhone}
            label="Verify"
          />
        </section>
      )}

      {/* Role switcher */}
      {user.role !== "admin" && (
        <section className="bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
              Active marketplace role
            </h3>
            <p className="text-xs text-[#4d6075] dark:text-[#8da2b8] mt-1">
              Switch between listing spare capacity and searching flights anytime.
            </p>
          </div>
          <div className="grid grid-cols-2 p-1 bg-[#eef2f6] dark:bg-[#08111d] border border-[#d8e0ea] dark:border-[#1e3046] rounded-[5px] gap-1">
            {(["lite", "heavy"] as const).map((role) => (
              <button
                key={role}
                type="button"
                disabled={loading || user.role === role}
                onClick={() => handleSwitchRole(role)}
                className={`h-10 rounded-[3px] font-mono text-xs font-medium uppercase tracking-wider transition-colors ${
                  user.role === role
                    ? "bg-[#1e3a5f] text-white dark:bg-[#0ea5e9] dark:text-[#08111d]"
                    : "text-[#4d6075] dark:text-[#8da2b8] hover:text-[#0d1b2a] dark:hover:text-[#edf2f7]"
                }`}
              >
                {role === "lite" ? "LITE · Supply" : "HEAVY · Demand"}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
