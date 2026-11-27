import React, { useState } from "react";
import { X, AlertCircle } from "lucide-react";
import { api } from "../../lib/api";
import { useToast } from "../../contexts/ToastContext";
import { formatCurrency, formatDate, getRemainingCapacity } from "../../lib/utils";
import { Avatar, RatingStars } from "../../components/ui";
import { ListingWithUser } from "../../types";

interface Props {
  listing: ListingWithUser;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SendRequestModal({ listing, onClose, onSuccess }: Props) {
  const { toast } = useToast();
  const [kg, setKg] = useState("");
  const [note, setNote] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [agreedToRisk, setAgreedToRisk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const remaining = getRemainingCapacity(listing.listing.availableCapacityKg, listing.listing.bookedCapacityKg);
  const requested = parseFloat(kg) || 0;
  const total = requested * parseFloat(listing.listing.pricePerKg);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!kg || requested < 0.5) { setError("Please enter at least 0.5 kg"); return; }
    if (requested > remaining) { setError(`Only ${remaining.toFixed(0)} kg available`); return; }
    if (!agreedToRisk) { setError("You must agree to the P2P luggage exchange advisory and liability terms."); return; }
    setLoading(true);
    try {
      await api.post("/bookings", {
        listingId: listing.listing.id,
        requestedCapacityKg: requested,
        buyerNote: note || null,
        buyerWhatsapp: whatsapp || null,
        buyerInstagram: instagram || null,
      });
      onSuccess();
    } catch (err: any) {
      setError(err.message);
      toast({ title: "Request failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/60 backdrop-blur-sm">
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[92vh] flex flex-col my-auto overflow-hidden animate-fade-in border border-slate-200 dark:border-slate-800">

        {/* Header - Fixed at top */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0 bg-slate-50/50 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Send Booking Request</h2>
              <span className="text-[11px] bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 font-semibold px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-800/50">
                Listing #{listing.listing.id}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {listing.listing.airline} {listing.listing.flightNumber} · {listing.listing.origin} → {listing.listing.destination} · {formatDate(listing.listing.departureDate)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="send-request-form" onSubmit={handleSubmit} className="overflow-y-auto p-4 sm:p-5 flex-1 space-y-3.5">
          {/* LITE User Info */}
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <Avatar name={listing.liteUser.fullName} image={listing.liteUser.profileImage} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white truncate">{listing.liteUser.fullName}</p>
              <RatingStars rating={listing.liteUser.rating} count={listing.liteUser.ratingCount} />
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] text-slate-400 dark:text-slate-500">Available</p>
              <p className="font-bold text-sky-600 dark:text-sky-400 text-sm">{remaining.toFixed(1)} kg</p>
            </div>
          </div>

          {/* Simulation Notice */}
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-2.5 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 dark:text-amber-300">
              <strong>Simulation Only:</strong> This sends a simulated booking request. No real baggage transfer is authorized.
            </p>
          </div>

          {/* Requested Capacity Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Baggage Capacity Required (kg) *
            </label>
            <input
              type="number"
              min="0.5"
              max={remaining}
              step="0.5"
              value={kg}
              onChange={(e) => setKg(e.target.value)}
              placeholder={`Enter kg (up to ${remaining.toFixed(1)} kg)`}
              className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 dark:focus:ring-sky-500/30"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Rate: {formatCurrency(listing.listing.pricePerKg)}/kg · Available: {remaining.toFixed(1)} kg
            </p>
          </div>

          {/* P2P Total Amount */}
          {requested > 0 && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3">
              <div className="flex justify-between items-center">
                <p className="text-sm text-emerald-900 dark:text-emerald-200 font-bold">
                  Agreed P2P Total: {formatCurrency(total)}
                </p>
                <span className="text-[10px] font-semibold bg-emerald-200/70 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 px-2 py-0.5 rounded">
                  Direct P2P Settlement
                </span>
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                {requested.toFixed(1)} kg × {formatCurrency(listing.listing.pricePerKg)}/kg. Settled directly between passengers (UPI/cash). Platform holds ₹0.
              </p>
            </div>
          )}

          {/* Contact Details */}
          <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 space-y-2">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">📱 Your Contact Details (Shared once accepted)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">WhatsApp Number</label>
                <input
                  type="text"
                  placeholder="+91 9876543210"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">Instagram ID (optional)</label>
                <input
                  type="text"
                  placeholder="@username"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-[#1e3a5f] bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Allows the LITE user to coordinate airport concourse meetup with you.
            </p>
          </div>

          {/* Message Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Message to LITE User (optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Returning from family trip, need extra space for gifts..."
              maxLength={500}
              rows={2}
              className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 resize-none"
            />
          </div>

          {/* Luggage Protocol & Liability Checkbox */}
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3 text-xs text-amber-900 dark:text-amber-200 space-y-2">
            <p className="font-semibold text-amber-900 dark:text-amber-300 text-xs">
              ⚠️ Airport Concourse Luggage Protocol:
            </p>
            <p className="text-[11px] text-amber-800 dark:text-amber-300/90 leading-relaxed">
              We advise that luggage handover takes place <strong>strictly AFTER the first airport terminal security entry check and BEFORE airline baggage check-in</strong>. Both passengers must walk to the airline check-in counter together.
            </p>
            <label className="flex items-start gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToRisk}
                onChange={(e) => setAgreedToRisk(e.target.checked)}
                className="mt-0.5 rounded text-[#1e3a5f] focus:ring-[#1e3a5f]"
              />
              <span className="text-[11px] text-amber-950 dark:text-amber-200 font-medium">
                I understand this platform only connects passengers and is NOT responsible for any wrongdoing, lost items, or disputes. I undertake this exchange at my own risk.
              </span>
            </label>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-lg p-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
        </form>

        {/* Footer - Pinned at bottom so action buttons are always accessible */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="send-request-form"
            disabled={loading || !kg || requested < 0.5 || !agreedToRisk}
            className="flex-1 py-2.5 px-4 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm shadow-sm"
          >
            {loading ? "Sending..." : "Send Request"}
          </button>
        </div>

      </div>
    </div>
  );
}

