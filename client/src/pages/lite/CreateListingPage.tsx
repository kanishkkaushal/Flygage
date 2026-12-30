import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Info } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";
import { api } from "../../lib/api";
import {
  SimulationNotice,
  Field,
  Input,
  Select,
  Textarea,
  MotionButton,
} from "../../components/ui";
import { AirportSelect } from "../../components/AirportSelect";
import { INDIAN_AIRLINES, formatCurrency, formatFlightNumber } from "../../lib/utils";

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
    if (form.origin && form.origin === form.destination) {
      e.destination = "Origin and destination cannot be the same";
    }
    if (!form.departureDate) e.departureDate = "Departure date is required";
    if (form.departureDate && new Date(form.departureDate) < new Date(new Date().toDateString())) {
      e.departureDate = "Date cannot be in the past";
    }
    if (!form.departureTime) e.departureTime = "Departure time is required";
    if (!form.totalAllowanceKg || totalAllowance < 1) e.totalAllowanceKg = "Must be at least 1 kg";
    if (form.plannedUsageKg === "") e.plannedUsageKg = "Required";
    if (plannedUsage >= totalAllowance && totalAllowance > 0) {
      e.plannedUsageKg = "Planned usage must be less than total allowance";
    }
    if (!form.pricePerKg || pricePerKg < 1) e.pricePerKg = "Price must be at least ₹1";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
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
      toast({
        title: "Listing published",
        description: "Your listing is now visible to HEAVY passengers on the same flight.",
        variant: "success",
      });
      navigate("/lite/listings");
    } catch (err: any) {
      toast({ title: "Failed to create listing", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto section-gutter py-10 space-y-6">
      <div className="pb-6 border-b border-[#d8e0ea] dark:border-[#1e3046]">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d6075] dark:text-[#8da2b8] mb-2">
          LITE Supply Entry
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
          List spare baggage capacity
        </h1>
        <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] mt-1">
          Enter your flight details and unused checked weight.
        </p>
      </div>

      <SimulationNotice />

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            Flight information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Airline" error={errors.airline}>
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
            <Field label="Flight Number" error={errors.flightNumber}>
              <Input
                value={form.flightNumber}
                onChange={(e) => setForm({ ...form, flightNumber: formatFlightNumber(e.target.value) })}
                placeholder="e.g. 6E-345"
                className="font-mono"
                error={errors.flightNumber}
              />
            </Field>
            <Field label="Departure Airport" error={errors.origin}>
              <AirportSelect
                value={form.origin}
                onChange={(val) => setForm({ ...form, origin: val })}
                excludeValue={form.destination}
                placeholder="Select departure city or code"
                error={errors.origin}
              />
            </Field>
            <Field label="Destination Airport" error={errors.destination}>
              <AirportSelect
                value={form.destination}
                onChange={(val) => setForm({ ...form, destination: val })}
                excludeValue={form.origin}
                placeholder="Select destination city or code"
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
            <div className="grid grid-cols-2 gap-3">
              <Field label="Departure Time" error={errors.departureTime}>
                <Input
                  type="time"
                  value={form.departureTime}
                  onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
                  error={errors.departureTime}
                />
              </Field>
              <Field label="Arrival (opt.)">
                <Input
                  type="time"
                  value={form.arrivalTime}
                  onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
                />
              </Field>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            Baggage capacity
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Total Allowance (kg)" error={errors.totalAllowanceKg}>
              <Input
                type="number"
                min="1"
                max="100"
                step="0.5"
                value={form.totalAllowanceKg}
                onChange={(e) => setForm({ ...form, totalAllowanceKg: e.target.value })}
                placeholder="e.g. 15"
                className="tabular"
                error={errors.totalAllowanceKg}
              />
            </Field>
            <Field label="Planned Usage (kg)" error={errors.plannedUsageKg}>
              <Input
                type="number"
                min="0"
                max={form.totalAllowanceKg || "100"}
                step="0.5"
                value={form.plannedUsageKg}
                onChange={(e) => setForm({ ...form, plannedUsageKg: e.target.value })}
                placeholder="e.g. 3"
                className="tabular"
                error={errors.plannedUsageKg}
              />
            </Field>
          </div>

          {totalAllowance > 0 && plannedUsage >= 0 && (
            <div
              className={`p-3.5 rounded-[5px] border flex items-center gap-3 text-sm tabular ${
                availableCapacity > 0
                  ? "bg-sky-50/80 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/50 text-[#0c4a6e] dark:text-sky-200"
                  : "bg-red-50/80 dark:bg-red-950/30 border-red-200 dark:border-red-800/50 text-red-800 dark:text-red-300"
              }`}
            >
              <Info className="w-4 h-4 shrink-0" />
              <span>
                Available capacity to list:{" "}
                <strong className="font-mono">{availableCapacity.toFixed(1)} kg</strong>
              </span>
            </div>
          )}

          <Field label="Baggage Type">
            <Select
              value={form.baggageType}
              onChange={(e) => setForm({ ...form, baggageType: e.target.value })}
            >
              <option value="checked">Checked baggage</option>
              <option value="other">Other (experimentation only)</option>
            </Select>
          </Field>
        </section>

        <section className="bg-white dark:bg-[#0e1b2c] rounded-md border border-[#d8e0ea] dark:border-[#1e3046] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
            Pricing &amp; notes
          </h2>
          <Field label="Asking Price per kg (INR)" error={errors.pricePerKg}>
            <Input
              type="number"
              min="1"
              step="1"
              value={form.pricePerKg}
              onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })}
              placeholder="e.g. 100"
              className="tabular"
              error={errors.pricePerKg}
            />
          </Field>

          {totalPrice > 0 && (
            <div className="p-3.5 rounded-[5px] bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex items-baseline justify-between gap-4 tabular">
              <span className="text-xs text-emerald-900 dark:text-emerald-200">
                Simulated max earnings ({availableCapacity.toFixed(1)} kg × {formatCurrency(pricePerKg)})
              </span>
              <span className="font-display text-xl font-semibold text-emerald-800 dark:text-emerald-300">
                {formatCurrency(totalPrice)}
              </span>
            </div>
          )}

          <Field label="Description (optional)" hint={`${form.description.length}/500`}>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Traveling light for a day trip."
              maxLength={500}
              rows={3}
            />
          </Field>
        </section>

        <div className="flex gap-3 pt-2">
          <MotionButton
            type="button"
            variant="outline"
            size="md"
            className="flex-1"
            onClick={() => navigate(-1)}
            label="Cancel"
          />
          <MotionButton
            type="submit"
            variant="primary"
            size="md"
            className="flex-1"
            disabled={loading || availableCapacity <= 0}
            label={loading ? "Publishing..." : "Publish listing"}
          />
        </div>
      </form>
    </div>
  );
}
