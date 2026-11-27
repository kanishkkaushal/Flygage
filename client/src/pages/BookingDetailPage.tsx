import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft, Plane, CheckCircle, XCircle, Package,
  MessageCircle, ExternalLink, ShieldAlert, AlertTriangle, Phone, Save
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../lib/api";
import { formatCurrency, formatDate, formatDateTime } from "../lib/utils";
import { Avatar, RatingStars, StatusBadge, Skeleton, ConfirmDialog } from "../components/ui";

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [confirmAction, setConfirmAction] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Direct contact state
  const [myWhatsapp, setMyWhatsapp] = useState("");
  const [myInstagram, setMyInstagram] = useState("");
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await api.get<any>(`/bookings/${id}`);
        setData(result);
        const isSel = user?.id === result.booking.sellerId;
        setMyWhatsapp((isSel ? result.booking.sellerWhatsapp : result.booking.buyerWhatsapp) || "");
        setMyInstagram((isSel ? result.booking.sellerInstagram : result.booking.buyerInstagram) || "");
      } catch {
        toast({ title: "Booking not found", variant: "destructive" });
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user]);

  const updateStatus = async (status: string) => {
    setActionLoading(true);
    try {
      const { booking } = await api.patch<any>(`/bookings/${id}/status`, { status });
      setData((prev: any) => ({ ...prev, booking }));
      toast({ title: `Booking ${status}`, variant: "success" });
    } catch (err: any) {
      toast({ title: "Action failed", description: err.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContact(true);
    try {
      const { booking } = await api.patch<any>(`/bookings/${id}/contact`, {
        whatsapp: myWhatsapp,
        instagram: myInstagram,
      });
      setData((prev: any) => ({ ...prev, booking }));
      toast({ title: "Contact details updated!", description: "The other passenger can now connect with you.", variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to update contact", description: err.message, variant: "destructive" });
    } finally {
      setSavingContact(false);
    }
  };

  if (loading) return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-4">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-64" />
    </div>
  );

  if (!data) return null;
  const { booking, listing, buyer, seller } = data;

  const isSeller = user?.id === booking.sellerId;
  const isBuyer = user?.id === booking.buyerId;
  const otherParty = isSeller ? buyer : seller;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-start justify-between mb-5 gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Booking #{booking.id}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{formatDateTime(booking.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={booking.status} />
          {booking.isDemo && <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded px-2 py-0.5">DEMO</span>}
        </div>
      </div>

      {/* Flight info */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Plane className="w-4 h-4 text-sky-500" />
          <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Flight Details</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500">Airline</p>
            <p className="font-medium text-slate-900 dark:text-slate-200">{listing?.airline}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500">Flight</p>
            <p className="font-mono font-medium text-slate-900 dark:text-slate-200">{listing?.flightNumber}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500">Route</p>
            <p className="font-medium text-slate-900 dark:text-slate-200">{listing?.origin} → {listing?.destination}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500">Date</p>
            <p className="font-medium text-slate-900 dark:text-slate-200">{formatDate(listing?.departureDate)}</p>
          </div>
        </div>
      </div>

      {/* Transaction summary */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-900 dark:text-white text-sm">P2P Transaction Summary</h2>
          <span className="text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
            Direct P2P Settlement
          </span>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Agreed capacity</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">{booking.requestedCapacityKg} kg</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Rate per kg</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">{formatCurrency(booking.pricePerKg)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <span className="font-semibold text-slate-900 dark:text-white">Total Settlement</span>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">Paid directly between passengers (UPI / Cash)</p>
            </div>
            <span className="font-bold text-green-700 dark:text-green-400 text-lg">{formatCurrency(booking.totalAmount)}</span>
          </div>
        </div>
        <div className="mt-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-lg p-3 text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2">
          <Package className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p>
            <strong>Platform Role:</strong> Flygage strictly connects passengers. The actual financial transaction is handled <strong>100% Peer-to-Peer (P2P)</strong> directly between you two. The platform does not collect or hold any payments.
          </p>
        </div>
      </div>

      {/* Critical Luggage Exchange Advisory & Liability Disclaimer */}
      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-xl p-5 mb-4">
        <div className="flex items-center gap-2 mb-2 text-amber-900 dark:text-amber-300">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <h2 className="font-semibold text-sm">Luggage Exchange Protocol & Liability Notice</h2>
        </div>
        <div className="space-y-2 text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
          <p>
            📍 <strong>Where to Meet:</strong> We strictly advise that luggage handover takes place <strong>AFTER the first airport terminal security entry check (CISF/security entrance gate) and BEFORE airline baggage check-in</strong>.
          </p>
          <p>
            🤝 <strong>Walk Together:</strong> Both the LITE passenger and HEAVY passenger must walk to the airline check-in counter together to check the luggage in. Never accept bags without inspecting their contents.
          </p>
          <p className="pt-1 text-[11px] text-amber-900 dark:text-amber-200 border-t border-amber-200 dark:border-amber-900/50 font-medium">
            ⚠️ <strong>Legal Disclaimer:</strong> Flygage is not responsible for any wrongdoing, illegal items, lost or damaged luggage, airline excess baggage fines, or disputes. You undertake all interactions and luggage exchanges entirely at your own risk.
          </p>
        </div>
      </div>

      {/* Direct Contact Details (Visible once Accepted or Completed) */}
      {(booking.status === "accepted" || booking.status === "completed") && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-sky-200 dark:border-sky-900/60 shadow-sm p-5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <MessageCircle className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h2 className="font-semibold text-slate-900 dark:text-white text-sm">🤝 Direct P2P Contact Details</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Coordinate where to meet at the departures concourse before heading to the airline check-in counter together.
          </p>

          {/* Other party's contact */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-200 dark:border-slate-700 mb-4">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {isSeller ? "HEAVY Passenger's Contact" : "LITE Passenger's Contact"} ({otherParty?.fullName})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              {/* WhatsApp */}
              <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <span className="text-base">💬</span>
                  <div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">WhatsApp</p>
                    <p className="font-medium text-slate-800 dark:text-slate-200 text-xs">
                      {(isSeller ? booking.buyerWhatsapp : booking.sellerWhatsapp) || "Not shared yet"}
                    </p>
                  </div>
                </div>
                {(isSeller ? booking.buyerWhatsapp : booking.sellerWhatsapp) && (
                  <a
                    href={`https://wa.me/${(isSeller ? booking.buyerWhatsapp : booking.sellerWhatsapp)?.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-md font-medium transition-colors shadow-sm"
                  >
                    Chat <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Instagram */}
              <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <span className="text-base">📸</span>
                  <div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">Instagram</p>
                    <p className="font-medium text-slate-800 dark:text-slate-200 text-xs">
                      {(isSeller ? booking.buyerInstagram : booking.sellerInstagram) ? `@${(isSeller ? booking.buyerInstagram : booking.sellerInstagram)?.replace(/^@/, "")}` : "Not shared yet"}
                    </p>
                  </div>
                </div>
                {(isSeller ? booking.buyerInstagram : booking.sellerInstagram) && (
                  <a
                    href={`https://instagram.com/${(isSeller ? booking.buyerInstagram : booking.sellerInstagram)?.replace(/^@/, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white px-2.5 py-1 rounded-md font-medium transition-opacity shadow-sm"
                  >
                    Profile <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Update My Contact Details */}
          <form onSubmit={saveContact} className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Share or update your contact details:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Your WhatsApp Number</label>
                <input
                  type="text"
                  placeholder="+91 9876543210"
                  value={myWhatsapp}
                  onChange={(e) => setMyWhatsapp(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Your Instagram ID</label>
                <input
                  type="text"
                  placeholder="@yourusername"
                  value={myInstagram}
                  onChange={(e) => setMyInstagram(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingContact}
              className="flex items-center gap-1.5 text-xs font-semibold bg-[#1e3a5f] hover:bg-[#1a3356] dark:bg-sky-600 dark:hover:bg-sky-500 text-white px-3.5 py-2 rounded-lg transition-colors disabled:opacity-50 shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              {savingContact ? "Saving..." : "Save & Share Contact"}
            </button>
          </form>
        </div>
      )}

      {/* Parties */}
      {otherParty && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 mb-4">
          <h2 className="font-semibold text-slate-900 dark:text-white text-sm mb-3">
            {isSeller ? "HEAVY Passenger (Buyer)" : "LITE Passenger (Seller)"}
          </h2>
          <div className="flex items-center gap-3">
            <Avatar name={otherParty.fullName} image={otherParty.profileImage} />
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{otherParty.fullName}</p>
              <RatingStars rating={otherParty.rating} />
            </div>
          </div>
        </div>
      )}

      {/* Notes */}
      {(booking.buyerNote || booking.sellerNote) && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 mb-4 space-y-3">
          {booking.buyerNote && (
            <div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">Message from HEAVY user</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 rounded-lg p-3">{booking.buyerNote}</p>
            </div>
          )}
          {booking.sellerNote && (
            <div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">Response from LITE user</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 rounded-lg p-3">{booking.sellerNote}</p>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3">
        {isSeller && booking.status === "pending" && (
          <div className="flex gap-3">
            <button
              onClick={() => setConfirmAction("rejected")}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 border border-red-200 dark:border-red-800/80 text-red-600 dark:text-red-400 font-semibold rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <XCircle className="w-4 h-4" /> Reject
            </button>
            <button
              onClick={() => setConfirmAction("accepted")}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors shadow-sm"
            >
              <CheckCircle className="w-4 h-4" /> Accept
            </button>
          </div>
        )}
        {isSeller && booking.status === "accepted" && (
          <button
            onClick={() => setConfirmAction("completed")}
            className="w-full py-3 px-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
          >
            Mark as Completed
          </button>
        )}
        {isBuyer && booking.status === "pending" && (
          <button
            onClick={() => setConfirmAction("cancelled")}
            className="w-full py-3 px-4 border border-red-200 dark:border-red-800/80 text-red-600 dark:text-red-400 font-semibold rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
          >
            Cancel Request
          </button>
        )}
        <Link to={`/listings/${listing?.id}`} className="text-center text-sm font-medium py-2.5 px-4 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors">
          View Listing
        </Link>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === "accepted" ? "Accept Request?" :
          confirmAction === "rejected" ? "Reject Request?" :
          confirmAction === "completed" ? "Mark as Completed?" :
          "Cancel Booking?"
        }
        description={
          confirmAction === "accepted" ? "Accept this simulated booking. The buyer will be notified." :
          confirmAction === "rejected" ? "Reject this booking request. The buyer will be notified." :
          confirmAction === "completed" ? "Mark this simulated booking as completed." :
          "Cancel your booking request. This cannot be undone."
        }
        confirmLabel={
          confirmAction === "accepted" ? "Accept" :
          confirmAction === "rejected" ? "Reject" :
          confirmAction === "completed" ? "Complete" : "Cancel Booking"
        }
        confirmVariant={confirmAction === "rejected" || confirmAction === "cancelled" ? "danger" : "primary"}
        onConfirm={() => confirmAction && updateStatus(confirmAction)}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
