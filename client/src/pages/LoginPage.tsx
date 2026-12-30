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
    <div className="min-h-[calc(100svh-4.5rem)] flex items-center justify-center px-4 py-14 bg-[#F8F5ED] dark:bg-[#0A1324]">
      <div className="w-full max-w-[440px]">
        <div className="bg-white dark:bg-[#101D35] border border-[#E2DACB] dark:border-[#1F304D] rounded-md overflow-hidden">
          <div className="px-7 pt-8 pb-6 border-b border-[#EFEADE] dark:border-[#1A2B45]">
            <Link to="/" className="inline-flex mb-6">
              <Logo size="md" />
            </Link>
            <h1 className="font-display text-2xl font-bold text-[#101D35] dark:text-[#F8F5ED]">
              Sign in
            </h1>
            <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] mt-1">
              Access your listings, bookings, or a demo account.
            </p>
          </div>

          <div className="p-7 space-y-6">
            <div className="border border-[#E2DACB] dark:border-[#1F304D] rounded-md overflow-hidden bg-[#FBF9F4] dark:bg-[#0A1324]">
              <div className="px-3.5 py-2 border-b border-[#EFEADE] dark:border-[#1A2B45] font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4D5E73] dark:text-[#9EB0C7]">
                Quick demo fill
              </div>
              <div className="divide-y divide-[#EFEADE] dark:divide-[#1A2B45]">
                {DEMO_ACCOUNTS.map((acct) => (
                  <button
                    key={acct.email}
                    type="button"
                    onClick={() => setForm({ email: acct.email, password: acct.pass })}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#F3EEE2] dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RoleBadge role={acct.role} />
                      <span className="text-xs font-medium text-[#101D35] dark:text-[#F8F5ED] truncate">
                        {acct.label}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#4D5E73] dark:text-[#9EB0C7] shrink-0">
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7E8C9E] hover:text-[#101D35] dark:hover:text-[#F8F5ED] transition-colors"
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

            <p className="text-center text-sm text-[#4D5E73] dark:text-[#9EB0C7]">
              New here?{" "}
              <Link
                to="/register"
                className="m-link m-link--quiet font-display font-semibold text-[#263D5B] dark:text-[#D6B77A]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
