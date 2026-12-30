import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Logo } from "../components/brand/Logo";
import { Field, Input, MotionButton, RoleBadge } from "../components/ui";

const DEMO_ACCOUNTS: { role: "lite" | "heavy" | "admin"; label: string; email: string; pass: string }[] = [
  { role: "lite", label: "Arjun Sharma", email: "arjun@demo.com", pass: "demo1234" },
  { role: "heavy", label: "Deepa Krishnan", email: "deepa@demo.com", pass: "demo1234" },
  { role: "admin", label: "Platform Admin", email: "admin@liteheavy.com", pass: "admin1234" },
];

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast({ title: "Welcome back", variant: "success" });
      navigate("/dashboard");
    } catch (err: any) {
      toast({ title: "Sign in failed", description: err.message, variant: "destructive" });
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
              Sign in to Flygage
            </h1>
            <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] mt-1">
              Access your listings, requests, or the demo sandbox.
            </p>
          </div>

          <div className="p-7 space-y-6">
            {/* Quick demo credentials */}
            <div className="border border-[#d8e0ea] dark:border-[#1e3046] rounded-md overflow-hidden bg-[#f9fafc] dark:bg-[#08111d]">
              <div className="px-3.5 py-2 border-b border-[#e6ecf2] dark:border-[#17283d] font-mono text-[10px] uppercase tracking-[0.08em] text-[#4d6075] dark:text-[#8da2b8]">
                Quick Demo Fill
              </div>
              <div className="divide-y divide-[#e6ecf2] dark:divide-[#17283d]">
                {DEMO_ACCOUNTS.map((acct) => (
                  <button
                    key={acct.email}
                    type="button"
                    onClick={() => setForm({ email: acct.email, password: acct.pass })}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#eef3f8] dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RoleBadge role={acct.role} />
                      <span className="text-xs font-medium text-[#0d1b2a] dark:text-[#edf2f7] truncate">
                        {acct.label}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#4d6075] dark:text-[#8da2b8] shrink-0">
                      {acct.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Email address">
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Field>

              <Field label="Password">
                <div className="relative">
                  <Input
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter password"
                    autoComplete="current-password"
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
                disabled={loading || !form.email || !form.password}
                label={loading ? "Signing in..." : "Sign in"}
                iconRight={!loading ? <ArrowRight className="w-4 h-4" /> : undefined}
              />
            </form>

            <p className="text-center text-sm text-[#4d6075] dark:text-[#8da2b8]">
              New here?{" "}
              <Link to="/register" className="m-link m-link--quiet font-medium text-[#1e3a5f] dark:text-[#38bdf8]">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
