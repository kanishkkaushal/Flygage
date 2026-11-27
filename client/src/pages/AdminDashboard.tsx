import React, { useState, useEffect } from "react";
import { Users, Package, BookOpen, TrendingUp, Shield, Ban, CheckCircle, Trash2, ChevronDown } from "lucide-react";
import { useToast } from "../contexts/ToastContext";
import { api } from "../lib/api";
import { formatCurrency, formatDate, formatDateTime } from "../lib/utils";
import { StatusBadge, StatCard, Skeleton } from "../components/ui";
import { DashboardStats } from "../types";

type Tab = "overview" | "users" | "listings" | "bookings" | "policies";

export default function AdminDashboard() {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, usersData, listingsData, bookingsData, policiesData] = await Promise.all([
          api.get<{ stats: DashboardStats }>("/admin/stats"),
          api.get<{ users: any[] }>("/admin/users"),
          api.get<{ listings: any[] }>("/admin/listings"),
          api.get<{ bookings: any[] }>("/admin/bookings"),
          api.get<{ policies: any[] }>("/admin/policies"),
        ]);
        setStats(statsData.stats);
        setUsers(usersData.users);
        setListings(listingsData.listings);
        setBookings(bookingsData.bookings);
        setPolicies(policiesData.policies);
      } catch (err: any) {
        toast({ title: "Failed to load admin data", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const toggleUserStatus = async (id: number, isActive: boolean) => {
    try {
      await api.patch(`/admin/users/${id}/status`, { isActive: !isActive });
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, isActive: !isActive } : u));
      toast({ title: `User ${!isActive ? "activated" : "suspended"}`, variant: "success" });
    } catch (err: any) {
      toast({ title: "Action failed", description: err.message, variant: "destructive" });
    }
  };

  const toggleListingStatus = async (id: number, status: string) => {
    const newStatus = status === "active" ? "paused" : "active";
    try {
      await api.patch(`/admin/listings/${id}/status`, { status: newStatus });
      setListings((prev) => prev.map((l) => l.listing.id === id ? { ...l, listing: { ...l.listing, status: newStatus } } : l));
      toast({ title: "Listing updated", variant: "success" });
    } catch (err: any) {
      toast({ title: "Action failed", description: err.message, variant: "destructive" });
    }
  };

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: TrendingUp },
    { id: "users", label: `Users (${users.length})`, icon: Users },
    { id: "listings", label: `Listings (${listings.length})`, icon: Package },
    { id: "bookings", label: `Bookings (${bookings.length})`, icon: BookOpen },
    { id: "policies", label: `Policies (${policies.length})`, icon: Shield },
  ];

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Flygage marketplace management</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6 overflow-x-auto">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              tab === id
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "overview" && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatCard label="Total Users" value={stats.totalUsers} icon={Users} color="navy" />
            <StatCard label="LITE Users" value={stats.liteUsers} icon={Package} color="sky" />
            <StatCard label="HEAVY Users" value={stats.heavyUsers} icon={Package} color="amber" />
            <StatCard label="Active Listings" value={stats.activeListings} icon={Package} color="green" />
            <StatCard label="Total Bookings" value={stats.totalBookings} icon={BookOpen} color="purple" />
            <StatCard label="Simulated Value" value={formatCurrency(stats.totalSimulatedValue || 0)} icon={TrendingUp} color="green" />
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-300">
            <strong>⚠️ Admin Notice:</strong> This is an MVP simulation. All transactions shown are simulated. No real money has changed hands.
          </div>
        </div>
      )}

      {/* Users */}
      {tab === "users" && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  {["ID", "Name", "Email", "Role", "Rating", "Demo", "Status", "Joined", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 text-slate-400 dark:text-slate-500 font-mono">#{u.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{u.fullName}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-32 truncate">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        u.role === "lite" ? "bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300" :
                        u.role === "heavy" ? "bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300" :
                        "bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
                      }`}>{u.role.toUpperCase()}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{parseFloat(u.rating).toFixed(1)} ({u.ratingCount})</td>
                    <td className="px-4 py-3">{u.isDemo ? <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">DEMO</span> : "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.isActive ? "bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-300" : "bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400"}`}>
                        {u.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 dark:text-slate-500 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      {u.role !== "admin" && (
                        <button
                          onClick={() => toggleUserStatus(u.id, u.isActive)}
                          className={`text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors ${
                            u.isActive
                              ? "border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                              : "border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/40"
                          }`}
                        >
                          {u.isActive ? "Suspend" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Listings */}
      {tab === "listings" && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  {["ID", "User", "Flight", "Route", "Date", "Available", "Price/kg", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {listings.map(({ listing, user: lUser }) => (
                  <tr key={listing.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 text-slate-400 dark:text-slate-500 font-mono">#{listing.id}</td>
                    <td className="px-4 py-3 text-slate-900 dark:text-white max-w-24 truncate">{lUser.fullName}</td>
                    <td className="px-4 py-3 font-mono text-xs dark:text-slate-300">{listing.airline} {listing.flightNumber}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{listing.origin} → {listing.destination}</td>
                    <td className="px-4 py-3 whitespace-nowrap dark:text-slate-300">{formatDate(listing.departureDate)}</td>
                    <td className="px-4 py-3 dark:text-slate-200">{(parseFloat(listing.availableCapacityKg) - parseFloat(listing.bookedCapacityKg)).toFixed(0)} kg</td>
                    <td className="px-4 py-3 font-medium dark:text-green-400">{formatCurrency(listing.pricePerKg)}</td>
                    <td className="px-4 py-3"><StatusBadge status={listing.status} type="listing" /></td>
                    <td className="px-4 py-3">
                      {listing.status !== "deleted" && (
                        <button
                          onClick={() => toggleListingStatus(listing.id, listing.status)}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                        >
                          {listing.status === "active" ? "Pause" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bookings */}
      {tab === "bookings" && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  {["ID", "Buyer", "Flight", "Capacity", "Total", "Status", "Demo", "Date"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map(({ booking, listing, buyer }) => (
                  <tr key={booking.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 text-slate-400 dark:text-slate-500 font-mono">#{booking.id}</td>
                    <td className="px-4 py-3 text-slate-900 dark:text-white">{buyer?.fullName}</td>
                    <td className="px-4 py-3 font-mono text-xs whitespace-nowrap dark:text-slate-300">{listing?.airline} {listing?.flightNumber}</td>
                    <td className="px-4 py-3 dark:text-slate-200">{booking.requestedCapacityKg} kg</td>
                    <td className="px-4 py-3 font-semibold text-green-700 dark:text-green-400">{formatCurrency(booking.totalAmount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={booking.status} /></td>
                    <td className="px-4 py-3">{booking.isDemo ? <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">DEMO</span> : "—"}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-400 dark:text-slate-500">{formatDate(booking.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Policies */}
      {tab === "policies" && (
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-300">
            <strong>Note:</strong> All airline policies are set to UNKNOWN by default. In production, verify policies directly with airlines before enabling any real transactions.
          </div>
          {policies.map((p) => (
            <div key={p.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{p.airline}</h3>
                  <div className="mt-1">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      p.policyStatus === "SEPARATE_PNR_ALLOWED" ? "bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-300" :
                      p.policyStatus === "SAME_PNR_ONLY" ? "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300" :
                      p.policyStatus === "NOT_ALLOWED" ? "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300" :
                      "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}>{p.policyStatus}</span>
                  </div>
                  {p.conditions && <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{p.conditions}</p>}
                  {p.officialPolicyUrl && (
                    <a href={p.officialPolicyUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-600 dark:text-sky-400 hover:underline mt-1 inline-block">
                      Official Policy →
                    </a>
                  )}
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 text-right">
                  <p>ID: #{p.id}</p>
                  {p.lastVerifiedAt && <p>Verified: {formatDate(p.lastVerifiedAt)}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
