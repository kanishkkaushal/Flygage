import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Plane, Star, Shield, ArrowLeft, Package } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../lib/api";
import { formatCurrency, formatDate, formatTime, getRemainingCapacity } from "../lib/utils";
import { Avatar, RatingStars, StatusBadge, SimulationNotice, Skeleton } from "../components/ui";
import SendRequestModal from "./heavy/SendRequestModal";

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showRequest, setShowRequest] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await api.get<any>(`/listings/${id}`);
        setData(result);
      } catch (err: any) {
        toast({ title: "Listing not found", variant: "destructive" });
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (!data) return null;
  const { listing, liteUser } = data;
  const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
  const isOwner = user?.id === listing.userId;
  const isHeavy = user?.role === "heavy";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {listing.isDemo && (
        <div className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg px-3 py-2 mb-4">
          ⚠️ DEMO DATA — This is a simulated listing for marketplace experimentation only.
        </div>
      )}

      <SimulationNotice />

      {/* Main card */}
      <div className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1e3a5f] to-[#1a3356] dark:from-slate-900 dark:to-slate-800 p-6 text-white border-b border-slate-800">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Plane className="w-5 h-5 text-sky-300" />
                <span className="font-bold text-xl">{listing.airline}</span>
                <span className="text-sm font-mono bg-white/10 px-2 py-0.5 rounded">{listing.flightNumber}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300 text-lg">
                <span>{listing.origin}</span>
                <span>→</span>
                <span>{listing.destination}</span>
              </div>
            </div>
            <StatusBadge status={listing.status} type="listing" />
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-300">
            <span>📅 {formatDate(listing.departureDate)}</span>
            <span>⏰ {formatTime(listing.departureTime)}{listing.arrivalTime ? ` – ${formatTime(listing.arrivalTime)}` : ""}</span>
            <span>🧳 {listing.baggageType === "checked" ? "Checked Baggage" : "Other"}</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Capacity & Pricing */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 rounded-xl p-4 text-center">
              <p className="text-xs text-sky-600 dark:text-sky-400 font-medium mb-1">Available</p>
              <p className="text-2xl font-bold text-sky-700 dark:text-sky-300">{remaining.toFixed(0)}<span className="text-base font-normal"> kg</span></p>
            </div>
            <div className="bg-green-50 dark:bg-green-950/40 border border-green-100 dark:border-green-900/40 rounded-xl p-4 text-center">
              <p className="text-xs text-green-600 dark:text-green-400 font-medium mb-1">Price per kg</p>
              <p className="text-xl font-bold text-green-700 dark:text-green-300">{formatCurrency(listing.pricePerKg)}</p>
            </div>
            <div className="bg-[#1e3a5f]/5 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center">
              <p className="text-xs text-[#1e3a5f]/70 dark:text-slate-400 font-medium mb-1">Max total</p>
              <p className="text-xl font-bold text-[#1e3a5f] dark:text-sky-300">{formatCurrency(parseFloat(listing.pricePerKg) * remaining)}</p>
            </div>
          </div>

          {/* Description */}
          {listing.description && (
            <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">"{listing.description}"</p>
            </div>
          )}

          {/* LITE User */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-5 mb-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3 text-sm">About the LITE Passenger</h3>
            <div className="flex items-center gap-3">
              <Avatar name={liteUser.fullName} image={liteUser.profileImage} size="lg" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{liteUser.fullName.split(" ")[0]}</p>
                <RatingStars rating={liteUser.rating} count={liteUser.ratingCount} />
                <div className="flex items-center gap-2 mt-1">
                  {liteUser.phoneVerified && (
                    <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                      <Shield className="w-3 h-3" /> Phone Verified
                    </span>
                  )}
                  <span className="text-xs text-slate-400 dark:text-slate-500">Member since {formatDate(liteUser.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3 mb-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <p className="font-semibold text-slate-800 dark:text-slate-200">🤝 Direct P2P Transaction:</p>
            <p>
              Once accepted, connect on WhatsApp or Instagram to coordinate. Luggage exchange should happen in the departures concourse between the 1st security gate check and airline check-in counter.
            </p>
          </div>

          {isHeavy && !isOwner && listing.status === "active" && remaining > 0 ? (
            <button
              onClick={() => setShowRequest(true)}
              className="w-full py-3.5 px-6 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm"
            >
              Send Booking Request (P2P Connect)
            </button>
          ) : isOwner ? (
            <Link
              to="/lite/listings"
              className="block text-center w-full py-3.5 px-6 border border-[#1e3a5f] dark:border-sky-500 text-[#1e3a5f] dark:text-sky-400 font-semibold rounded-xl hover:bg-[#1e3a5f]/5 dark:hover:bg-sky-950/30 transition-colors"
            >
              Manage This Listing
            </Link>
          ) : !user ? (
            <Link
              to="/register?role=heavy"
              className="block text-center w-full py-3.5 px-6 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors shadow-sm"
            >
              Sign Up to Send a Request
            </Link>
          ) : null}

          {listing.status !== "active" && (
            <div className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400">
              This listing is currently <strong>{listing.status}</strong> and not accepting requests.
            </div>
          )}

          <div className="mt-4 flex items-start gap-2 text-xs text-slate-400 dark:text-slate-500">
            <Package className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              Listing #{listing.id} · Published {formatDate(listing.createdAt)}
              {listing.expiresAt ? ` · Expires at departure` : ""}
            </span>
          </div>
        </div>
      </div>

      {showRequest && (
        <SendRequestModal
          listing={data}
          onClose={() => setShowRequest(false)}
          onSuccess={() => {
            setShowRequest(false);
            toast({ title: "Request sent!", description: "The LITE user will review your request.", variant: "success" });
          }}
        />
      )}
    </div>
  );
}
