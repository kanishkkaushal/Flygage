import React, { useState } from "react";
import { Search, Filter } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { SearchResult } from "../../types";
import { INDIAN_AIRLINES, formatFlightNumber } from "../../lib/utils";
import {
  ListingCard,
  SimulationNotice,
  Field,
  Input,
  Select,
  MotionButton,
} from "../../components/ui";
import { AirportSelect } from "../../components/AirportSelect";
import SendRequestModal from "./SendRequestModal";

export default function SearchPage() {
  const { toast } = useToast();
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
    if (!form.requestedCapacityKg || parseFloat(form.requestedCapacityKg) < 0.5) {
      e.requestedCapacityKg = "Min 0.5 kg";
    }
    return e;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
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
        toast({ title: "No matches found", description: "No LITE listings match this flight yet." });
      } else {
        toast({
          title: `Found ${result.totalFound} listing${result.totalFound > 1 ? "s" : ""}`,
          variant: "success",
        });
      }
    } catch (err: any) {
      toast({ title: "Search failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto section-gutter py-10 space-y-6">
      <div className="pb-6 border-b border-[#d8e0ea] dark:border-[#1e3046]">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8] mb-2">
          Flight Match Engine
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
          Find extra baggage capacity
        </h1>
        <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] mt-1">
          Search for LITE passengers listing spare allowance on your exact flight.
        </p>
      </div>

      <SimulationNotice />

      <form
        onSubmit={handleSearch}
        className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] p-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Airline *" error={errors.airline}>
            <Select
              value={form.airline}
              onChange={(e) => setForm({ ...form, airline: e.target.value })}
              error={errors.airline}
            >
              <option value="">Select airline</option>
              {INDIAN_AIRLINES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </Select>
          </Field>
          <Field label="Flight Number *" error={errors.flightNumber}>
            <Input
              value={form.flightNumber}
              onChange={(e) => setForm({ ...form, flightNumber: formatFlightNumber(e.target.value) })}
              placeholder="e.g. 6E-345"
              className="font-mono"
              error={errors.flightNumber}
            />
          </Field>
          <Field label="Departure Airport *" error={errors.origin}>
            <AirportSelect
              value={form.origin}
              onChange={(val) => setForm({ ...form, origin: val })}
              excludeValue={form.destination}
              placeholder="Select departure city or code"
              error={errors.origin}
            />
          </Field>
          <Field label="Destination Airport *" error={errors.destination}>
            <AirportSelect
              value={form.destination}
              onChange={(val) => setForm({ ...form, destination: val })}
              excludeValue={form.origin}
              placeholder="Select destination city or code"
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
          <Field label="Capacity Needed (kg) *" error={errors.requestedCapacityKg}>
            <Input
              type="number"
              min="0.5"
              max="50"
              step="0.5"
              value={form.requestedCapacityKg}
              onChange={(e) => setForm({ ...form, requestedCapacityKg: e.target.value })}
              placeholder="e.g. 10"
              className="tabular"
              error={errors.requestedCapacityKg}
            />
          </Field>
        </div>

        <div className="mt-6 pt-5 border-t border-[#e6ecf2] dark:border-[#17283d]">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8] flex items-center gap-1.5 mb-3">
            <Filter className="w-3.5 h-3.5" />
            Optional budget filters
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Max Price per kg (INR)">
              <Input
                type="number"
                min="0"
                value={form.maxPricePerKg}
                onChange={(e) => setForm({ ...form, maxPricePerKg: e.target.value })}
                placeholder="No limit"
                className="tabular"
              />
            </Field>
            <Field label="Maximum Total Budget (INR)">
              <Input
                type="number"
                min="0"
                value={form.maximumBudget}
                onChange={(e) => setForm({ ...form, maximumBudget: e.target.value })}
                placeholder="No limit"
                className="tabular"
              />
            </Field>
          </div>
        </div>

        <div className="mt-6">
          <MotionButton
            type="submit"
            disabled={loading}
            variant="primary"
            size="md"
            iconLeft={<Search className="w-4 h-4" />}
            label={loading ? "Searching..." : "Search listings"}
          />
        </div>
      </form>

      {results && (
        <div className="pt-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
              {results.totalFound > 0
                ? `${results.totalFound} matching listing${results.totalFound > 1 ? "s" : ""}`
                : "No matching listings"}
            </h2>
            {results.totalFound > 0 && (
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#4d6075] dark:text-[#8da2b8]">
                Sorted by price · capacity · rating
              </p>
            )}
          </div>

          {results.totalFound === 0 ? (
            <div className="bg-white dark:bg-[#0e1b2c] rounded-md border border-dashed border-[#c7d2df] dark:border-[#243852] p-12 text-center">
              <Search className="w-6 h-6 text-[#7c8ea3] mx-auto mb-3" />
              <h3 className="font-display text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mb-1.5">
                No LITE passengers listed this flight
              </h3>
              <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] max-w-sm mx-auto">
                No listings found for{" "}
                <strong className="font-mono text-[#0d1b2a] dark:text-white">
                  {results.searchParams.airline} {results.searchParams.flightNumber}
                </strong>{" "}
                on {results.searchParams.departureDate}.
              </p>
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
