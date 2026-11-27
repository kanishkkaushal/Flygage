import React from "react";
import { Shield, AlertTriangle, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function SafetyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 transition-colors">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-950/60 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-200 dark:border-amber-800/60">
          <Shield className="w-8 h-8 text-amber-600 dark:text-amber-400" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Safety, Terms & Privacy</h1>
        <p className="text-slate-500 dark:text-slate-400">Important information about Flygage's marketplace simulation</p>
      </div>

      <div className="space-y-6">
        <Section icon={<AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />} title="⚠️ Platform Disclaimer: Do It At Your Own Risk" bg="red">
          <div className="space-y-3 text-sm">
            <p className="font-semibold text-red-950 dark:text-red-200">
              Flygage is strictly a peer-to-peer (P2P) matching platform designed to connect passengers travelling on the same flight.
            </p>
            <p className="text-red-900 dark:text-red-300 leading-relaxed">
              <strong>Zero Liability Notice:</strong> The platform is <strong>NOT responsible for any wrongdoing, lost items, stolen property, prohibited substances, excess baggage penalties, or disputes</strong> between users. You engage, communicate, settle payments, and exchange luggage <strong>entirely at your own risk</strong>.
            </p>
            <p className="text-red-900 dark:text-red-300 leading-relaxed">
              <strong>P2P Settlement:</strong> The platform does not process, hold, or guarantee payments. Any monetary transaction is settled directly between the LITE passenger and HEAVY passenger (via UPI, cash, etc.) by mutual agreement.
            </p>
          </div>
        </Section>

        <Section icon={<Shield className="w-5 h-5 text-amber-600 dark:text-amber-400" />} title="📍 Airport Luggage Exchange Advisory" bg="amber">
          <div className="space-y-3 text-sm text-amber-950 dark:text-amber-200">
            <p className="font-medium text-amber-900 dark:text-amber-300">
              To minimize security risks and ensure airport compliance, we strongly advise adhering to the following protocol:
            </p>
            <ul className="list-disc list-inside space-y-2 leading-relaxed text-amber-900 dark:text-amber-300">
              <li>
                <strong>Designated Meetup Zone:</strong> Luggage handover must take place <strong>AFTER the first airport terminal security entry check (CISF/gate entrance) and BEFORE checking in at the airline counter</strong> in the public departures concourse.
              </li>
              <li>
                <strong>Walk to Check-in Together:</strong> Both the LITE user (allowance holder) and HEAVY user (luggage owner) <strong>MUST walk to the airline check-in counter together</strong> and remain present during baggage tagging.
              </li>
              <li>
                <strong>Mandatory Inspection:</strong> Both passengers must inspect the bag together before approaching check-in. Never accept or carry sealed packages, electronics with lithium batteries in checked luggage, or unidentified third-party items.
              </li>
              <li>
                <strong>Aviation & Airline Rules:</strong> Always comply with airline baggage rules and DGCA aviation security laws. If an airline staff member disallows sharing across tickets, respect their instructions immediately.
              </li>
            </ul>
          </div>
        </Section>

        <Section icon={<FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />} title="Terms of Use" bg="blue">
          <ul className="list-disc list-inside space-y-2 text-sm text-blue-900 dark:text-blue-200">
            <li>This application is a minimum viable product (MVP) for concept validation and experimentation only.</li>
            <li>All listed capacity, booking requests, and transactions are simulations with no legal or financial effect.</li>
            <li>Demo data is clearly labeled and does not represent real airline passengers or verified opportunities.</li>
            <li>Users are responsible for verifying any applicable airline policies before attempting any real-world action.</li>
            <li>The creators of Flygage accept no liability for decisions made based on this simulation.</li>
          </ul>
        </Section>

        <Section icon={<Shield className="w-5 h-5 text-green-600 dark:text-green-400" />} title="Privacy Policy" bg="green">
          <ul className="list-disc list-inside space-y-2 text-sm text-green-900 dark:text-green-200">
            <li>This MVP collects only basic registration information: name, email, and password (hashed).</li>
            <li>We do <strong>not</strong> collect PNR numbers, passport details, ticket screenshots, or payment card data.</li>
            <li>Passwords are securely hashed using bcrypt.</li>
            <li>Sessions are managed server-side with HttpOnly cookies.</li>
            <li>No data is sold to third parties.</li>
            <li>All data stored is for simulation purposes only and may be cleared periodically.</li>
          </ul>
        </Section>

        <Section icon={<Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />} title="Airline Policy Compliance" bg="purple">
          <p className="text-sm text-purple-900 dark:text-purple-200">
            All airline baggage policies in this database are marked as <strong>UNKNOWN</strong> by default.
            No airline has officially approved the Flygage concept. The platform does not claim that
            any baggage capacity transfer is legal, permitted, or endorsed by any airline.
          </p>
          <p className="text-sm mt-3 text-purple-900 dark:text-purple-200">
            In a future production version, this module would require verified written approval from each
            airline before enabling any real listing or transaction for that carrier.
          </p>
        </Section>

        <div className="bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            By using Flygage, you acknowledge and agree to these terms.
          </p>
          <Link to="/" className="inline-flex items-center gap-2 bg-[#1e3a5f] dark:bg-sky-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#1a3356] dark:hover:bg-sky-500 transition-colors">
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function Section({ icon, title, bg, children }: { icon: React.ReactNode; title: string; bg: string; children: React.ReactNode }) {
  const bgMap: Record<string, string> = {
    red: "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/50",
    amber: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50",
    blue: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
    green: "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-900/50",
    purple: "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
  };
  return (
    <div className={`rounded-xl border p-6 ${bgMap[bg] || "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"}`}>
      <h2 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2 text-lg">
        {icon} {title}
      </h2>
      <div className="text-slate-700 dark:text-slate-300 leading-relaxed">{children}</div>
    </div>
  );
}
