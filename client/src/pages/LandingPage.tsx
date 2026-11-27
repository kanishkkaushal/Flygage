import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plane, ArrowRight, Shield, Star, TrendingDown, Users } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLite = () => {
    if (user) {
      navigate("/lite/dashboard");
    } else {
      navigate("/register?role=lite");
    }
  };

  const handleHeavy = () => {
    if (user) {
      navigate("/heavy/dashboard");
    } else {
      navigate("/register?role=heavy");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#1e3a5f] via-[#1a3356] to-[#0f2744] text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.03%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%2220%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm font-medium mb-8">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Flygage MVP Prototype — Baggage Marketplace
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Travel lighter.
              <br />
              <span className="text-sky-400">Spend smarter.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 mb-4 leading-relaxed">
              Connecting passengers with unused baggage capacity to passengers who need more.
            </p>
            <p className="text-base text-sky-200 font-medium mb-10">
              Your unused baggage. Someone else's savings.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleLite}
                className="group flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-semibold py-4 px-8 rounded-xl transition-all shadow-lg hover:shadow-sky-500/25"
              >
                <Plane className="w-5 h-5 transform -rotate-45" />
                I'm LITE – I have unused baggage
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={handleHeavy}
                className="group flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold py-4 px-8 rounded-xl transition-all"
              >
                📦 I'm HEAVY – I need extra capacity
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <p className="mt-6 text-xs text-slate-400">
              🛡️ Flygage simulation only · No real transactions · Always comply with airline policies
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-[#1e3a5f] dark:text-sky-400 mb-3">How Flygage Works</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              A simple peer-to-peer marketplace connecting two types of passengers on the same flight.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* LITE side */}
            <div className="bg-white dark:bg-slate-950 rounded-2xl border border-sky-200 dark:border-sky-900/60 p-8 shadow-sm">
              <div className="inline-flex items-center gap-2 bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 font-bold px-3 py-1.5 rounded-full text-sm mb-5">
                <Plane className="w-4 h-4 transform -rotate-45" />
                LITE — Sell unused capacity
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Turn unused allowance into earnings</h3>
              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</div>
                  <p>Flying with unused baggage allowance? List it on Flygage.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
                  <p>Set your price per kg. HEAVY users on the same flight can find you.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
                  <p>Accept request, connect on WhatsApp / Instagram, and receive settlement directly P2P.</p>
                </div>
              </div>
              <div className="mt-5 bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 rounded-xl p-4">
                <p className="text-sm text-sky-700 dark:text-sky-300 font-medium">Example:</p>
                <p className="text-sm text-sky-600 dark:text-sky-400 mt-1">15 kg allowance, only using 3 kg → List 12 kg at ₹100/kg = ₹1,200 potential earnings</p>
              </div>
            </div>

            {/* HEAVY side */}
            <div className="bg-white dark:bg-slate-950 rounded-2xl border border-orange-200 dark:border-orange-900/60 p-8 shadow-sm">
              <div className="inline-flex items-center gap-2 bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 font-bold px-3 py-1.5 rounded-full text-sm mb-5">
                📦 HEAVY — Buy extra capacity
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Save on excess baggage fees</h3>
              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</div>
                  <p>Need more baggage space? Search for LITE users on the same flight.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
                  <p>Browse matching listings sorted by price. Find the best deal.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
                  <p>Connect on WhatsApp / Instagram, meet between security and check-in, and settle directly P2P.</p>
                </div>
              </div>
              <div className="mt-5 bg-orange-50 dark:bg-orange-950/40 border border-orange-100 dark:border-orange-900/40 rounded-xl p-4">
                <p className="text-sm text-orange-700 dark:text-orange-300 font-medium">Example:</p>
                <p className="text-sm text-orange-600 dark:text-orange-400 mt-1">Need 10 kg extra → Find LITE at ₹100/kg vs airline's ₹300/kg → Save ₹2,000!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Users, label: "Demo Users", value: "10+", color: "text-[#1e3a5f] dark:text-sky-400" },
              { icon: Plane, label: "Sample Flights", value: "5", color: "text-sky-600 dark:text-sky-400" },
              { icon: TrendingDown, label: "Avg. Savings", value: "60%", color: "text-green-600 dark:text-green-400" },
              { icon: Star, label: "Avg Rating", value: "4.6★", color: "text-amber-500" },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="text-center p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <Icon className={`w-8 h-8 mx-auto mb-2 ${color}`} />
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#1e3a5f] dark:bg-slate-900 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to explore Flygage?</h2>
          <p className="text-slate-300 mb-8">Try the demo with pre-loaded data or create your own account.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 px-8 rounded-xl transition-colors shadow-md"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold py-3 px-8 rounded-xl transition-colors"
            >
              Sign In with Demo Account
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Demo: arjun@demo.com (LITE) · deepa@demo.com (HEAVY) · admin@liteheavy.com (Admin) · Password: demo1234 / admin1234
          </p>
        </div>
      </section>

      {/* Safety notice */}
      <section className="py-10 bg-amber-50 dark:bg-amber-950/30 border-t border-amber-200 dark:border-amber-900/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800 dark:text-amber-300 mb-1">Important Safety & Legal Notice</p>
              <p className="text-sm text-amber-700 dark:text-amber-400 leading-relaxed">
                Flygage is an MVP simulation for marketplace concept validation only. <strong>No actual baggage transfers
                are authorized, facilitated, or should be attempted.</strong> Unused baggage allowances are not legally
                transferable between separate passengers without explicit airline approval. <strong>Never carry, check in, or
                accept unidentified third-party luggage.</strong> Always comply with airline policies, DGCA regulations, and
                applicable aviation security rules. <Link to="/safety" className="underline font-medium hover:text-amber-900 dark:hover:text-amber-200">Read full terms →</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
