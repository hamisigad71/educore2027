import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";

const TRUST_STATS = [
  { value: "1,500+", label: "Schools" },
  { value: "500k+", label: "Learners" },
  { value: "99.9%", label: "Uptime" },
];

const FEATURES = [
  "Staff & Learner Records",
  "Automated Timetabling",
  "CBC & KCSE Gradebooks",
  "Parent & Student Portal",
];

export default function WelcomeScreen() {
  return (
    <div className="md:hidden flex flex-col min-h-[100dvh] bg-white text-slate-900">
      {/* ─── TOP EDITORIAL HERO ─────────────────────────────────────────── */}
      <header className="relative flex-1 min-h-[54dvh] flex flex-col justify-between overflow-hidden bg-[#0A2540]">
        <img
          src="/mobile-hero-bg.jpg"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />

        {/* Directional navy scrim keeps classroom faces visible above and text crisp below */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,37,64,0.62) 0%, rgba(10,37,64,0.22) 24%, rgba(10,37,64,0.12) 42%, rgba(10,37,64,0.82) 72%, #0A2540 100%)",
          }}
        />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-white/95 shadow-sm overflow-hidden flex items-start justify-center shrink-0">
              <img
                src="/logo.png"
                alt=""
                aria-hidden="true"
                className="w-[168%] max-w-none -mt-[12%]"
              />
            </div>
            <span className="text-[15px] font-bold tracking-tight text-white drop-shadow-sm">
              EduCore
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2540]/55 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md border border-white/15">
            <ShieldCheck size={12} className="text-emerald-300 shrink-0" aria-hidden="true" />
            MOE Compliant
          </span>
        </div>

        {/* Bottom-anchored hero copy */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 px-6 pb-11 pt-24"
        >
          <h1 className="text-[2rem] font-bold leading-[1.1] tracking-tight text-white">
            Manage your school
            <br />
            <span
              className="italic font-normal text-emerald-300"
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              with absolute clarity.
            </span>
          </h1>

          <p className="mt-3 max-w-[300px] text-[13.5px] leading-relaxed text-slate-200/90">
            Fees, CBC &amp; KCSE gradebooks, timetables, and guardian updates — in one place.
          </p>

          <div className="mt-5 flex items-center gap-3.5 text-[11.5px]">
            {TRUST_STATS.map((stat, i) => (
              <React.Fragment key={stat.label}>
                <div className="flex items-baseline gap-1 whitespace-nowrap">
                  <span className="font-semibold text-white tabular-nums">{stat.value}</span>
                  <span className="text-white/65">{stat.label}</span>
                </div>
                {i < TRUST_STATS.length - 1 && (
                  <span aria-hidden="true" className="h-3 w-px bg-white/20" />
                )}
              </React.Fragment>
            ))}
          </div>
        </motion.div>
      </header>

      {/* ─── BOTTOM ACTION SHEET ────────────────────────────────────────── */}
      <main className="relative z-20 -mt-5 rounded-t-[28px] bg-white shadow-[0_-10px_28px_rgba(10,37,64,0.16)] px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {/* Borderless 2x2 feature grid */}
        <div className="mb-6 grid grid-cols-2 gap-x-4 gap-y-3">
          {FEATURES.map((feature) => (
            <div key={feature} className="flex items-start gap-2">
              <span className="mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Check size={11} strokeWidth={2.75} aria-hidden="true" />
              </span>
              <span className="text-[12px] font-medium leading-snug text-slate-700">
                {feature}
              </span>
            </div>
          ))}
        </div>

        {/* CTA stack */}
        <div className="flex flex-col gap-2.5">
          <Link
            to="/login?tab=register"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0A2540] text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#0d3054] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] focus-visible:ring-offset-2"
          >
            Create Account
            <ArrowRight size={15} aria-hidden="true" />
          </Link>

          <Link
            to="/login"
            className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-200 bg-white text-[14px] font-semibold text-[#0A2540] transition hover:bg-slate-50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] focus-visible:ring-offset-2"
          >
            Sign In
          </Link>
        </div>

        {/* Minimal footer */}
        <footer className="mt-6 border-t border-slate-100 pt-4 flex flex-col items-center gap-1.5 text-center">
          <div className="flex items-center gap-3 text-[11.5px] font-medium text-slate-400">
            <a href="#" className="py-1 px-0.5 hover:text-[#0A2540] transition-colors">
              Support
            </a>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <a href="#" className="py-1 px-0.5 hover:text-[#0A2540] transition-colors">
              Privacy
            </a>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <a href="#" className="py-1 px-0.5 hover:text-[#0A2540] transition-colors">
              Terms
            </a>
          </div>

          <p className="text-[11px] text-slate-400/80">
            &copy; {new Date().getFullYear()} EduCore · 🇰🇪 Designed for Kenya
          </p>
        </footer>
      </main>
    </div>
  );
}
