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
    <div className="min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-12 bg-[#f4f6f9] dark:bg-[#08111d]">
      <div className="w-full max-w-[440px]">
        <div className="bg-white dark:bg-[#0e1b2c] border border-[#d8e0ea] dark:border-[#1e3046] rounded-md overflow-hidden">
          <div className="px-7 pt-8 pb-6 border-b border-[#e6ecf2] dark:border-[#17283d]">
            <Link to="/" className="inline-flex mb-6">
              <Logo />
            </Link>
            <h1 className="font-display text-2xl font-semibold text-[#0d1b2a] dark:text-[#edf2f7]">
              Create your account
            </h1>
            <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] mt-1">
              You can switch between LITE and HEAVY anytime.
            </p>
          </div>

          <div className="p-7 space-y-5">
            {/* Segmented role switch */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8] mb-2">
                Starting role
              </p>
              <div className="grid grid-cols-2 p-1 bg-[#eef2f6] dark:bg-[#08111d] border border-[#d8e0ea] dark:border-[#1e3046] rounded-[5px] gap-1">
                {(["lite", "heavy"] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setForm({ ...form, role })}
                    className={`h-9 rounded-[3px] font-mono text-xs font-medium uppercase tracking-wider transition-colors ${
                      form.role === role
                        ? "bg-[#1e3a5f] text-white dark:bg-[#0ea5e9] dark:text-[#08111d]"
                        : "text-[#4d6075] dark:text-[#8da2b8] hover:text-[#0d1b2a] dark:hover:text-[#edf2f7]"
                    }`}
                  >
                    {role === "lite" ? "LITE · Supply" : "HEAVY · Demand"}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#4d6075] dark:text-[#8da2b8] mt-2">
                {form.role === "lite"
                  ? "List spare checked baggage allowance on your upcoming flight."
                  : "Search for spare allowance listed by passengers on your flight."}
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c8ea3] hover:text-[#0d1b2a] dark:hover:text-white transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </Field>

              <MotionButton
                type="submit"
                variant="primary"
                size="md"
                className="w-full mt-2"
                disabled={loading}
                label={loading ? "Creating account..." : "Create account"}
                iconRight={!loading ? <ArrowRight className="w-4 h-4" /> : undefined}
              />
            </form>

            <p className="text-center text-sm text-[#4d6075] dark:text-[#8da2b8]">
              Already registered?{" "}
              <Link to="/login" className="m-link m-link--quiet font-medium text-[#1e3a5f] dark:text-[#38bdf8]">
                Sign in
              </Link>
            </p>

            <p className="text-[11px] text-[#7c8ea3] dark:text-[#566b82] text-center leading-relaxed pt-2 border-t border-[#e6ecf2] dark:border-[#17283d]">
              Simulation MVP only. No real baggage transfers or payments are executed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
