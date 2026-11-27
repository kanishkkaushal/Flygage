import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Filter } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { SearchResult } from "../../types";
import { INDIAN_AIRLINES, formatFlightNumber } from "../../lib/utils";
import { ListingCard, SimulationNotice, EmptyState } from "../../components/ui";
import { AirportSelect } from "../../components/AirportSelect";
import SendRequestModal from "./SendRequestModal";

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, error, children }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function Input({ error, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <input
      {...props}
      className={`w-full px-3 py-2.5 bg-white dark:bg-slate-800 border rounded-lg text-base sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 dark:focus:ring-sky-500/30 ${
        error ? "border-red-400 bg-red-50 dark:bg-red-950/30" : "border-slate-300 dark:border-slate-700"
      } ${className || ""}`}
    />
  );
}

function Select({ error, children, className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
  return (
    <select
      {...props}
      className={`w-full px-3 py-2.5 bg-white dark:bg-slate-800 border rounded-lg text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 dark:focus:ring-sky-500/30 ${
        error ? "border-red-400 bg-red-50 dark:bg-red-950/30" : "border-slate-300 dark:border-slate-700"
      } ${className || ""}`}
    >
      {children}
    </select>
  );
}

export default function SearchPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [selectedListing, setSelectedListing] = useState<any>(null);

  const [form, setForm] = useState({
    airline: "",
    flightNumber: "",
    origin: "",
    destination: "",
    departureDate: "",
    requestedCapacityKg: "",
    maximumBudget: "",
    maxPricePerKg: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.airline) e.airline = "Required";
    if (!form.flightNumber) e.flightNumber = "Required";
    if (!form.origin) e.origin = "Required";
    if (!form.destination) e.destination = "Required";
    if (!form.departureDate) e.departureDate = "Required";
    if (!form.requestedCapacityKg || parseFloat(form.requestedCapacityKg) < 0.5) e.requestedCapacityKg = "Min 0.5 kg";
    return e;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const payload: any = {
        airline: form.airline,
        flightNumber: form.flightNumber.toUpperCase(),
        origin: form.origin,
        destination: form.destination,
        departureDate: form.departureDate,
        requestedCapacityKg: parseFloat(form.requestedCapacityKg),
      };
      if (form.maximumBudget) payload.maximumBudget = parseFloat(form.maximumBudget);
      if (form.maxPricePerKg) payload.maxPricePerKg = parseFloat(form.maxPricePerKg);

      const result = await api.post<SearchResult>("/search", payload);
      setResults(result);
      if (result.totalFound === 0) {
        toast({ title: "No matches found", description: "No LITE users have listed capacity for this flight yet." });
      } else {
        toast({ title: `Found ${result.totalFound} listing${result.totalFound > 1 ? "s" : ""}`, variant: "success" });
      }
    } catch (err: any) {
      toast({ title: "Search failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Search className="w-6 h-6 text-[#1e3a5f] dark:text-sky-400" />
          Find Extra Baggage Capacity
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Search for LITE passengers on your exact flight who have unused baggage space.
        </p>
      </div>

      <SimulationNotice />

      {/* Search form */}
      <form onSubmit={handleSearch} className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Airline *" error={errors.airline}>
            <Select value={form.airline} onChange={(e) => setForm({ ...form, airline: e.target.value })} error={errors.airline}>
              <option value="">Select airline</option>
              {INDIAN_AIRLINES.map((a) => <option key={a} value={a}>{a}</option>)}
            </Select>
          </Field>
          <Field label="Flight Number *" error={errors.flightNumber}>
            <Input
              value={form.flightNumber}
              onChange={(e) => setForm({ ...form, flightNumber: formatFlightNumber(e.target.value) })}
              placeholder="e.g. 6E-345"
              error={errors.flightNumber}
            />
          </Field>
          <Field label="Departure Airport / City *" error={errors.origin}>
            <AirportSelect
              value={form.origin}
              onChange={(val) => setForm({ ...form, origin: val })}
              excludeValue={form.destination}
              placeholder="Select departure city or airport"
              error={errors.origin}
            />
          </Field>
          <Field label="Destination Airport / City *" error={errors.destination}>
            <AirportSelect
              value={form.destination}
              onChange={(val) => setForm({ ...form, destination: val })}
              excludeValue={form.origin}
              placeholder="Select destination city or airport"
              error={errors.destination}
            />
          </Field>
          <Field label="Departure Date *" error={errors.departureDate}>
            <Input
              type="date"
              value={form.departureDate}
              onChange={(e) => setForm({ ...form, departureDate: e.target.value })}
              min={new Date().toISOString().split("T")[0]}
              error={errors.departureDate}
            />
          </Field>
          <Field label="Baggage Needed (kg) *" error={errors.requestedCapacityKg}>
            <Input
              type="number"
              min="0.5" max="50" step="0.5"
              value={form.requestedCapacityKg}
              onChange={(e) => setForm({ ...form, requestedCapacityKg: e.target.value })}
              placeholder="e.g. 10"
              error={errors.requestedCapacityKg}
            />
          </Field>
        </div>

        {/* Filters */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-3">
            <Filter className="w-3.5 h-3.5" /> Optional Filters
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Max Price per kg (₹)">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                <Input
                  type="number"
                  min="0"
                  value={form.maxPricePerKg}
                  onChange={(e) => setForm({ ...form, maxPricePerKg: e.target.value })}
                  placeholder="No limit"
                  className="pl-7"
                />
              </div>
            </Field>
            <Field label="Maximum Total Budget (₹)">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                <Input
                  type="number"
                  min="0"
                  value={form.maximumBudget}
                  onChange={(e) => setForm({ ...form, maximumBudget: e.target.value })}
                  placeholder="No limit"
                  className="pl-7"
                />
              </div>
            </Field>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors disabled:opacity-60 shadow-sm"
          >
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Searching...</>
            ) : (
              <><Search className="w-4 h-4" /> Search Listings</>
            )}
          </button>
        </div>
      </form>

      {/* Results */}
      {results && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {results.totalFound > 0
                ? `${results.totalFound} LITE listing${results.totalFound > 1 ? "s" : ""} found`
                : "No listings found"
              }
            </h2>
            {results.totalFound > 0 && (
              <p className="text-xs text-slate-400 dark:text-slate-500">Sorted by: Price · Capacity · Rating</p>
            )}
          </div>

          {results.totalFound === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-10 text-center">
              <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-7 h-7 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">No LITE users found for this flight</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                No LITE passengers have listed unused baggage capacity for{" "}
                <strong className="text-slate-900 dark:text-white">{results.searchParams.airline} {results.searchParams.flightNumber}</strong> on{" "}
                <strong className="text-slate-900 dark:text-white">{results.searchParams.departureDate}</strong>.
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">Try a different flight or check back later.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.results.map((item) => (
                <ListingCard
                  key={item.listing.id}
                  item={item}
                  onRequest={() => setSelectedListing(item)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {selectedListing && (
        <SendRequestModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onSuccess={() => {
            setSelectedListing(null);
            toast({ title: "Request sent!", description: "The LITE user will review your request.", variant: "success" });
          }}
        />
      )}
    </div>
  );
}
