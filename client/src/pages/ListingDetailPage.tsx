import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Shield, ArrowLeft, Calendar, Clock, Briefcase } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../lib/api";
import { formatCurrency, formatDate, formatTime, getRemainingCapacity } from "../lib/utils";
import {
  Avatar,
  RatingStars,
  StatusBadge,
  DemoTag,
  SimulationNotice,
  Skeleton,
  FlightStrip,
} from "../components/ui";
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
      } catch {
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
      <div className="max-w-3xl mx-auto section-gutter py-10 space-y-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (!data) return null;
  const { listing, liteUser } = data;
  const remaining = getRemainingCapacity(listing.availableCapacityKg, listing.bookedCapacityKg);
  const isOwner = user?.id === listing.userId;
  const isHeavy = user?.role === "heavy";

  return (
    <div className="max-w-3xl mx-auto section-gutter py-10 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-[#4d6075] dark:text-[#8da2b8] hover:text-[#0d1b2a] dark:hover:text-[#edf2f7] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <SimulationNotice />

      <article className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] overflow-hidden">
        {/* Flight header strip */}
        <div className="bg-[#0f2239] dark:bg-[#0b1625] px-6 py-5 text-white flex items-center justify-between gap-4 border-b border-white/10">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-sm font-semibold text-[#38bdf8]">
              {listing.flightNumber}
            </span>
            <span className="text-slate-400">/</span>
            <span className="font-display text-lg font-semibold">{listing.airline}</span>
            {listing.isDemo && <DemoTag />}
          </div>
          <StatusBadge status={listing.status} />
        </div>

        {/* Route & schedule */}
        <div className="px-6 py-7">
          <FlightStrip origin={listing.origin} destination={listing.destination} />

          <div className="mt-5 flex flex-wrap gap-6 font-mono text-xs text-[#4d6075] dark:text-[#8da2b8] tabular">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0ea5e9]" />
              {formatDate(listing.departureDate)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0ea5e9]" />
              {formatTime(listing.departureTime)}
              {listing.arrivalTime ? ` – ${formatTime(listing.arrivalTime)}` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#0ea5e9]" />
              {listing.baggageType === "checked" ? "Checked baggage" : "Other"}
            </span>
          </div>
        </div>

        {/* Perforation */}
        <div className="ticket-notch px-6">
          <div className="ticket-divider" />
        </div>

        {/* Capacity & price grid */}
        <div className="px-6 py-6 grid grid-cols-3 gap-4 tabular">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
              Available
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mt-1">
              {remaining.toFixed(0)} <span className="font-mono text-xs font-normal">kg</span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
              Rate / kg
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
              {formatCurrency(listing.pricePerKg)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
              Max Total
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#1e3a5f] dark:text-sky-300 mt-1">
              {formatCurrency(parseFloat(listing.pricePerKg) * remaining)}
            </p>
          </div>
        </div>

        {listing.description && (
          <div className="mx-6 mb-6 px-4 py-3.5 bg-[#f4f6f9] dark:bg-[#08111d] border border-[#e6ecf2] dark:border-[#17283d] rounded-[5px]">
            <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] leading-relaxed">
              &ldquo;{listing.description}&rdquo;
            </p>
          </div>
        )}

        {/* Passenger */}
        <div className="px-6 py-5 border-t border-[#e6ecf2] dark:border-[#17283d] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar name={liteUser.fullName} image={liteUser.profileImage} size="md" />
            <div>
              <p className="font-medium text-sm text-[#0d1b2a] dark:text-[#edf2f7]">
                {liteUser.fullName.split(" ")[0]}
              </p>
              <RatingStars rating={liteUser.rating} count={liteUser.ratingCount} />
            </div>
          </div>

          <div className="text-right font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8]">
            {liteUser.phoneVerified && (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 mr-3">
                <Shield className="w-3 h-3" /> Verified
              </span>
            )}
            <span>Joined {formatDate(liteUser.createdAt)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 space-y-4">
          <p className="text-xs text-[#4d6075] dark:text-[#8da2b8] leading-relaxed bg-[#f9fafc] dark:bg-[#08111d] border border-[#e6ecf2] dark:border-[#17283d] rounded-[5px] px-4 py-3">
            Once accepted, connect directly to coordinate. Handovers should occur only in the
            departures concourse between first security entry and airline check-in.
          </p>

          {isHeavy && !isOwner && listing.status === "active" && remaining > 0 ? (
            <button
              onClick={() => setShowRequest(true)}
              className="w-full min-h-[48px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
            >
              Send booking request
            </button>
          ) : isOwner ? (
            <Link
              to="/lite/listings"
              className="block text-center w-full min-h-[46px] leading-[46px] border border-[#cbd5e1] dark:border-[#243852] text-[#0d1b2a] dark:text-[#edf2f7] text-sm font-medium rounded-[5px] hover:border-[#1e3a5f] transition-colors"
            >
              Manage this listing
            </Link>
          ) : !user ? (
            <Link
              to="/register?role=heavy"
              className="block text-center w-full min-h-[48px] leading-[48px] bg-[#1e3a5f] dark:bg-[#0ea5e9] text-white dark:text-[#08111d] text-sm font-medium rounded-[5px] hover:bg-[#152b47] dark:hover:bg-[#38bdf8] transition-colors"
            >
              Sign up to request capacity
            </Link>
          ) : null}

          <p className="font-mono text-[10px] uppercase tracking-wider text-[#7c8ea3] dark:text-[#566b82]">
            Listing #{listing.id} · Published {formatDate(listing.createdAt)}
          </p>
        </div>
      </article>

      {showRequest && (
        <SendRequestModal
          listing={data}
          onClose={() => setShowRequest(false)}
          onSuccess={() => {
            setShowRequest(false);
            toast({
              title: "Request sent",
              description: "The LITE passenger will review your request.",
              variant: "success",
            });
          }}
        />
      )}
    </div>
  );
}
