import React, { useState } from "react";
import { User, Shield, Star, Phone, Calendar, CheckCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../lib/api";
import { formatDate, formatRating, getInitials } from "../lib/utils";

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
      const { user: updated } = await api.patch<{ user: any }>("/auth/profile", { fullName: name.trim() });
      updateUser(updated);
      setEditing(false);
      toast({ title: "Profile updated!", variant: "success" });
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
      toast({ title: "Phone verified! (Mock verification)", variant: "success" });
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
      toast({ title: `Switched to ${role.toUpperCase()}!`, variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to switch role", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">My Profile</h1>

      {/* Profile card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 mb-6">
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 rounded-2xl bg-[#1e3a5f] dark:bg-sky-600 text-white flex items-center justify-center text-2xl font-bold shrink-0">
            {getInitials(user.fullName)}
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="mb-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 dark:focus:ring-sky-500/30"
                  placeholder="Your full name"
                />
              </div>
            ) : (
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{user.fullName}</h2>
            )}
            <p className="text-slate-500 dark:text-slate-400 text-sm">{user.email}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                user.role === "lite" ? "bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300" :
                user.role === "heavy" ? "bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300" :
                "bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
              }`}>
                {user.role.toUpperCase()}
              </span>
              {user.phoneVerified && (
                <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                  <Shield className="w-3 h-3" /> Phone Verified
                </span>
              )}
              {user.isDemo && (
                <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-full px-2 py-0.5">DEMO</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          {editing ? (
            <>
              <button onClick={() => { setEditing(false); setName(user.fullName); }} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} disabled={loading} className="flex-1 py-2.5 bg-[#1e3a5f] dark:bg-sky-600 text-white rounded-xl text-sm font-semibold hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors disabled:opacity-60">
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="py-2.5 px-5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-center">
          <Star className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <p className="text-xl font-bold text-slate-900 dark:text-white">{formatRating(user.rating)}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Rating</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-center">
          <CheckCircle className="w-5 h-5 text-green-500 mx-auto mb-1" />
          <p className="text-xl font-bold text-slate-900 dark:text-white">{user.ratingCount}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Transactions</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-center">
          <Calendar className="w-5 h-5 text-sky-500 mx-auto mb-1" />
          <p className="text-sm font-bold text-slate-900 dark:text-white">{formatDate(user.createdAt)}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Member since</p>
        </div>
      </div>

      {/* Phone verification */}
      {!user.phoneVerified && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 mb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-slate-400 dark:text-slate-500" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">Phone Verification</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">Verify your phone to build trust</p>
              </div>
            </div>
            <button
              onClick={handleVerifyPhone}
              disabled={loading}
              className="text-sm font-semibold px-4 py-2 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 rounded-lg border border-green-200 dark:border-green-800/50 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors disabled:opacity-60"
            >
              Verify (Mock)
            </button>
          </div>
        </div>
      )}

      {/* Role switch */}
      {user.role !== "admin" && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 mb-6">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Switch Role</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            You can be both LITE and HEAVY on different journeys. Switch your active role here.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleSwitchRole("lite")}
              disabled={loading || user.role === "lite"}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                user.role === "lite"
                  ? "bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-2 border-sky-300 dark:border-sky-600 cursor-default"
                  : "border border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-300"
              }`}
            >
              ✈️ I'm LITE
              {user.role === "lite" && " (Active)"}
            </button>
            <button
              onClick={() => handleSwitchRole("heavy")}
              disabled={loading || user.role === "heavy"}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                user.role === "heavy"
                  ? "bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border-2 border-orange-300 dark:border-orange-600 cursor-default"
                  : "border border-slate-200 dark:border-slate-700 hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-orange-700 dark:hover:text-orange-300"
              }`}
            >
              📦 I'm HEAVY
              {user.role === "heavy" && " (Active)"}
            </button>
          </div>
        </div>
      )}

      {/* Account info */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
        <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm mb-3">Account Information</h3>
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex justify-between">
            <span>Account ID</span>
            <span className="font-mono text-slate-400 dark:text-slate-500">#{user.id}</span>
          </div>
          <div className="flex justify-between">
            <span>Email</span>
            <span className="text-slate-800 dark:text-slate-200">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span>Member since</span>
            <span>{formatDate(user.createdAt)}</span>
          </div>
        </div>
        {user.isDemo && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg p-2">
            ⚠️ This is a demo account for experimentation purposes only.
          </p>
        )}
      </div>
    </div>
  );
}
