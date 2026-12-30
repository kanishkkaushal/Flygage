import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Logo } from "../components/brand/Logo";
import { Field, Input, MotionButton } from "../components/ui";

export default function RegisterPage() {
  const [params] = useSearchParams();
  const initRole = (params.get("role") as "lite" | "heavy") || "heavy";

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: initRole,
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      e.fullName = "Name must be at least 2 characters";
    }
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) {
      e.email = "Valid email required";
    }
    if (!form.password || form.password.length < 8) {
      e.password = "Password must be at least 8 characters";
    }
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
      await register(form);
      toast({ title: "Welcome to Flygage", variant: "success" });
      navigate(form.role === "lite" ? "/lite/dashboard" : "/heavy/dashboard");
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100svh-4.5rem)] flex items-center justify-center px-4 py-14 bg-[#F8F5ED] dark:bg-[#0A1324]">
      <div className="w-full max-w-[440px]">
        <div className="bg-white dark:bg-[#101D35] border border-[#E2DACB] dark:border-[#1F304D] rounded-md overflow-hidden">
          <div className="px-7 pt-8 pb-6 border-b border-[#EFEADE] dark:border-[#1A2B45]">
            <Link to="/" className="inline-flex mb-6">
              <Logo size="md" />
            </Link>
            <h1 className="font-display text-2xl font-bold text-[#101D35] dark:text-[#F8F5ED]">
              Create your account
            </h1>
            <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] mt-1">
              You can switch between LITE and HEAVY anytime.
            </p>
          </div>

          <div className="p-7 space-y-5">
            {/* Role Selector: LITE = Blue, HEAVY = Champagne Gold */}
            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4D5E73] dark:text-[#9EB0C7] mb-2">
                Starting role
              </p>
              <div className="grid grid-cols-2 p-1 bg-[#F3EEE2] dark:bg-[#0A1324] border border-[#E2DACB] dark:border-[#1F304D] rounded-[5px] gap-1">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "lite" })}
                  className={`h-10 rounded-[3px] font-display text-xs font-semibold uppercase tracking-wider transition-colors ${
                    form.role === "lite"
                      ? "bg-[#263D5B] text-[#F8F5ED]"
                      : "text-[#4D5E73] dark:text-[#9EB0C7] hover:text-[#101D35] dark:hover:text-[#F8F5ED]"
                  }`}
                >
                  LITE · Capacity
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "heavy" })}
                  className={`h-10 rounded-[3px] font-display text-xs font-semibold uppercase tracking-wider transition-colors ${
                    form.role === "heavy"
                      ? "bg-[#D6B77A] text-[#101D35]"
                      : "text-[#4D5E73] dark:text-[#9EB0C7] hover:text-[#101D35] dark:hover:text-[#F8F5ED]"
                  }`}
                >
                  HEAVY · Extra bag
                </button>
              </div>
              <p className="text-xs text-[#4D5E73] dark:text-[#9EB0C7] mt-2">
                {form.role === "lite"
                  ? "List unused checked baggage capacity on your upcoming flight."
                  : "Find spare capacity on your flight to avoid excess baggage fees."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Full name" error={errors.fullName}>
                <Input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Arjun Sharma"
                  error={errors.fullName}
                />
              </Field>

              <Field label="Email address" error={errors.email}>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  error={errors.email}
                />
              </Field>

              <Field label="Password" error={errors.password}>
                <div className="relative">
                  <Input
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="At least 8 characters"
                    error={errors.password}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7E8C9E] hover:text-[#101D35] dark:hover:text-[#F8F5ED] transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </Field>

              <MotionButton
                type="submit"
                variant={form.role === "lite" ? "blue" : "gold"}
                size="md"
                className="w-full mt-2"
                disabled={loading}
                label={loading ? "Creating account..." : "Create account"}
                iconRight={!loading ? <ArrowRight className="w-4 h-4" /> : undefined}
              />
            </form>

            <p className="text-center text-sm text-[#4D5E73] dark:text-[#9EB0C7]">
              Already registered?{" "}
              <Link
                to="/login"
                className="m-link m-link--quiet font-display font-semibold text-[#263D5B] dark:text-[#D6B77A]"
              >
                Sign in
              </Link>
            </p>

            <p className="text-[11px] text-[#7E8C9E] dark:text-[#6B7E96] text-center leading-relaxed pt-2 border-t border-[#EFEADE] dark:border-[#1A2B45]">
              Simulation MVP only. No real baggage transfers or payments are executed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
