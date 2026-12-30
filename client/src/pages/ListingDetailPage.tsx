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
        className="inline-flex items-center gap-1.5 text-sm text-[#4D5E73] dark:text-[#9EB0C7] hover:text-[#101D35] dark:hover:text-[#F8F5ED] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <SimulationNotice />

      <article className="bg-white dark:bg-[#101D35] rounded-md border border-[#E2DACB] dark:border-[#1F304D] overflow-hidden">
        {/* Flight header strip */}
        <div className="bg-[#101D35] dark:bg-[#0D182C] px-6 py-5 text-white flex items-center justify-between gap-4 border-b border-white/10">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-sm font-semibold text-[#D6B77A]">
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

          <div className="mt-5 flex flex-wrap gap-6 font-mono text-xs text-[#4D5E73] dark:text-[#9EB0C7] tabular">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#D6B77A]" />
              {formatDate(listing.departureDate)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D6B77A]" />
              {formatTime(listing.departureTime)}
              {listing.arrivalTime ? ` – ${formatTime(listing.arrivalTime)}` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#D6B77A]" />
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
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
              Available
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#101D35] dark:text-[#F8F5ED] mt-1">
              {remaining.toFixed(0)} <span className="font-mono text-xs font-normal">kg</span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
              Rate / kg
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
              {formatCurrency(listing.pricePerKg)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D5E73] dark:text-[#9EB0C7]">
              Max Total
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#263D5B] dark:text-sky-300 mt-1">
              {formatCurrency(parseFloat(listing.pricePerKg) * remaining)}
            </p>
          </div>
        </div>

        {listing.description && (
          <div className="mx-6 mb-6 px-4 py-3.5 bg-[#F8F5ED] dark:bg-[#0A1324] border border-[#EFEADE] dark:border-[#1A2B45] rounded-[5px]">
            <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] leading-relaxed">
              &ldquo;{listing.description}&rdquo;
            </p>
          </div>
        )}

        {/* Passenger */}
        <div className="px-6 py-5 border-t border-[#EFEADE] dark:border-[#1A2B45] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar name={liteUser.fullName} image={liteUser.profileImage} size="md" />
            <div>
              <p className="font-medium text-sm text-[#101D35] dark:text-[#F8F5ED]">
                {liteUser.fullName.split(" ")[0]}
              </p>
              <RatingStars rating={liteUser.rating} count={liteUser.ratingCount} />
            </div>
          </div>

          <div className="text-right font-mono text-[11px] text-[#4D5E73] dark:text-[#9EB0C7]">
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
          <p className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] leading-relaxed bg-[#FBF9F4] dark:bg-[#0A1324] border border-[#EFEADE] dark:border-[#1A2B45] rounded-[5px] px-4 py-3">
            Once accepted, connect directly to coordinate. Handovers should occur only in the
            departures concourse between first security entry and airline check-in.
          </p>

          {isHeavy && !isOwner && listing.status === "active" && remaining > 0 ? (
            <button
              onClick={() => setShowRequest(true)}
              className="w-full min-h-[48px] bg-[#263D5B] dark:bg-[#D6B77A] text-white dark:text-[#0A1324] text-sm font-medium rounded-[5px] hover:bg-[#1E324D] dark:hover:bg-[#D6B77A] transition-colors"
            >
              Send booking request
            </button>
          ) : isOwner ? (
            <Link
              to="/lite/listings"
              className="block text-center w-full min-h-[46px] leading-[46px] border border-[#D6CEBF] dark:border-[#243958] text-[#101D35] dark:text-[#F8F5ED] text-sm font-medium rounded-[5px] hover:border-[#263D5B] transition-colors"
            >
              Manage this listing
            </Link>
          ) : !user ? (
            <Link
              to="/register?role=heavy"
              className="block text-center w-full min-h-[48px] leading-[48px] bg-[#263D5B] dark:bg-[#D6B77A] text-white dark:text-[#0A1324] text-sm font-medium rounded-[5px] hover:bg-[#1E324D] dark:hover:bg-[#D6B77A] transition-colors"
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
