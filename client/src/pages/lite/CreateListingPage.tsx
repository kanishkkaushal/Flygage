import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plane, Info, ChevronDown } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import { SimulationNotice } from "../../components/ui";
import { AirportSelect } from "../../components/AirportSelect";
import { INDIAN_AIRLINES, formatFlightNumber } from "../../lib/utils";

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, error, children }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{error}</p>}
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

export default function CreateListingPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    airline: "",
    flightNumber: "",
    origin: "",
    destination: "",
    departureDate: "",
    departureTime: "",
    arrivalTime: "",
    totalAllowanceKg: "",
    plannedUsageKg: "",
    baggageType: "checked",
    pricePerKg: "",
    description: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalAllowance = parseFloat(form.totalAllowanceKg) || 0;
  const plannedUsage = parseFloat(form.plannedUsageKg) || 0;
  const availableCapacity = Math.max(0, totalAllowance - plannedUsage);
  const pricePerKg = parseFloat(form.pricePerKg) || 0;
  const totalPrice = availableCapacity * pricePerKg;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.airline) e.airline = "Airline is required";
    if (!form.flightNumber) e.flightNumber = "Flight number is required";
    if (!form.origin) e.origin = "Departure airport is required";
    if (!form.destination) e.destination = "Destination is required";
    if (form.origin === form.destination) e.destination = "Origin and destination cannot be the same";
    if (!form.departureDate) e.departureDate = "Departure date is required";
    if (new Date(form.departureDate) < new Date(new Date().toDateString())) e.departureDate = "Date cannot be in the past";
    if (!form.departureTime) e.departureTime = "Departure time is required";
    if (!form.totalAllowanceKg || totalAllowance < 1) e.totalAllowanceKg = "Must be at least 1 kg";
    if (form.plannedUsageKg === "") e.plannedUsageKg = "Required";
    if (plannedUsage >= totalAllowance) e.plannedUsageKg = "Planned usage must be less than total allowance";
    if (!form.pricePerKg || pricePerKg < 1) e.pricePerKg = "Price must be at least ₹1";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await api.post("/listings", {
        ...form,
        totalAllowanceKg: totalAllowance,
        plannedUsageKg: plannedUsage,
        pricePerKg,
        arrivalTime: form.arrivalTime || null,
        description: form.description || null,
      });
      toast({ title: "Listing created!", description: "Your listing is now live for HEAVY users to find.", variant: "success" });
      navigate("/lite/listings");
    } catch (err: any) {
      toast({ title: "Failed to create listing", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Plane className="w-6 h-6 text-sky-500" />
          List Your Unused Capacity
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Help HEAVY passengers on the same flight find affordable baggage space.
        </p>
      </div>

      <SimulationNotice />

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Flight Information */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Plane className="w-4 h-4 text-sky-500" /> Flight Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Airline" error={errors.airline}>
              <Select value={form.airline} onChange={(e) => setForm({ ...form, airline: e.target.value })} error={errors.airline}>
                <option value="">Select airline</option>
                {INDIAN_AIRLINES.map((a) => <option key={a} value={a}>{a}</option>)}
              </Select>
            </Field>
            <Field label="Flight Number" error={errors.flightNumber}>
              <Input
                value={form.flightNumber}
                onChange={(e) => setForm({ ...form, flightNumber: formatFlightNumber(e.target.value) })}
                placeholder="e.g. 6E-345"
                error={errors.flightNumber}
              />
            </Field>
            <Field label="Departure Airport / City" error={errors.origin}>
              <AirportSelect
                value={form.origin}
                onChange={(val) => setForm({ ...form, origin: val })}
                excludeValue={form.destination}
                placeholder="Select departure city or airport"
                error={errors.origin}
              />
            </Field>
            <Field label="Destination Airport / City" error={errors.destination}>
              <AirportSelect
                value={form.destination}
                onChange={(val) => setForm({ ...form, destination: val })}
                excludeValue={form.origin}
                placeholder="Select destination city or airport"
                error={errors.destination}
              />
            </Field>
            <Field label="Departure Date" error={errors.departureDate}>
              <Input
                type="date"
                value={form.departureDate}
                onChange={(e) => setForm({ ...form, departureDate: e.target.value })}
                min={new Date().toISOString().split("T")[0]}
                error={errors.departureDate}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Departure Time" error={errors.departureTime}>
                <Input type="time" value={form.departureTime} onChange={(e) => setForm({ ...form, departureTime: e.target.value })} error={errors.departureTime} />
              </Field>
              <Field label="Arrival Time (opt.)">
                <Input type="time" value={form.arrivalTime} onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })} />
              </Field>
            </div>
          </div>
        </div>

        {/* Baggage Capacity */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Baggage Capacity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Total Baggage Allowance (kg)" error={errors.totalAllowanceKg}>
              <Input
                type="number"
                min="1" max="100" step="0.5"
                value={form.totalAllowanceKg}
                onChange={(e) => setForm({ ...form, totalAllowanceKg: e.target.value })}
                placeholder="e.g. 15"
                error={errors.totalAllowanceKg}
              />
            </Field>
            <Field label="Your Planned Usage (kg)" error={errors.plannedUsageKg}>
              <Input
                type="number"
                min="0" max={form.totalAllowanceKg || "100"} step="0.5"
                value={form.plannedUsageKg}
                onChange={(e) => setForm({ ...form, plannedUsageKg: e.target.value })}
                placeholder="e.g. 3"
                error={errors.plannedUsageKg}
              />
            </Field>
          </div>

          {/* Auto calculated */}
          {totalAllowance > 0 && plannedUsage >= 0 && (
            <div className={`mt-4 p-4 rounded-xl flex items-center gap-3 ${availableCapacity > 0 ? "bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/50" : "bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50"}`}>
              <Info className={`w-5 h-5 shrink-0 ${availableCapacity > 0 ? "text-sky-600 dark:text-sky-400" : "text-red-500 dark:text-red-400"}`} />
              <div>
                <p className={`text-sm font-semibold ${availableCapacity > 0 ? "text-sky-800 dark:text-sky-300" : "text-red-700 dark:text-red-300"}`}>
                  Available capacity to list: <strong>{availableCapacity.toFixed(1)} kg</strong>
                </p>
                {availableCapacity <= 0 && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">Your planned usage exceeds your allowance. Please adjust.</p>
                )}
              </div>
            </div>
          )}

          <div className="mt-4">
            <Field label="Baggage Type">
              <Select value={form.baggageType} onChange={(e) => setForm({ ...form, baggageType: e.target.value })}>
                <option value="checked">Checked Baggage</option>
                <option value="other">Other (Experimentation Only)</option>
              </Select>
            </Field>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Pricing</h2>
          <Field label="Asking Price per kg (₹)" error={errors.pricePerKg}>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <Input
                type="number"
                min="1" step="1"
                value={form.pricePerKg}
                onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })}
                placeholder="e.g. 100"
                className="pl-7"
                error={errors.pricePerKg}
              />
            </div>
          </Field>

          {totalPrice > 0 && (
            <div className="mt-4 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900/50 rounded-xl p-4">
              <p className="text-sm text-green-700 dark:text-green-300">
                💰 Potential simulated earnings:{" "}
                <strong className="text-green-800 dark:text-green-200">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </strong>{" "}
                ({availableCapacity.toFixed(0)} kg × ₹{pricePerKg}/kg)
              </p>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Additional Information</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Business trip, travelling very light. Happy to help!"
              maxLength={500}
              rows={3}
              className="w-full px-3 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-base sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/30 dark:focus:ring-sky-500/30 resize-none"
            />
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 text-right">{form.description.length}/500</p>
          </div>
        </div>

        {/* Legal notice */}
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-4">
          <p className="text-sm text-amber-800 dark:text-amber-300">
            <strong>⚠️ Important:</strong> By publishing this listing, you confirm that this is a simulation for marketplace
            experimentation only. You are NOT authorizing or facilitating an actual baggage transfer. Actual transfers require
            explicit airline approval and may not be permitted.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-3 px-4 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || availableCapacity <= 0}
            className="flex-1 py-3 px-4 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {loading ? "Publishing..." : "Publish Listing"}
          </button>
        </div>
      </form>
    </div>
  );
}
