import React, { useState } from "react";
import { useSubscription, MODULAR_PREMIUM_CATALOG } from "@/context/SubscriptionContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, CheckCircle2, ShieldCheck, 
  Smartphone, ArrowRight, Loader2, Lock 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface FeatureGateProps {
  featureId: string;
  children: React.ReactNode;
}

export function FeatureGate({ featureId, children }: FeatureGateProps) {
  const { isFeatureUnlocked, unlockFeature } = useSubscription();
  const config = MODULAR_PREMIUM_CATALOG[featureId];

  const [phone, setPhone] = useState("+254 7");
  const [isProcessing, setIsProcessing] = useState(false);
  const [stkSent, setStkSent] = useState(false);

  // If feature is active or not in catalog, render unobstructed
  if (!config || isFeatureUnlocked(featureId)) {
    return <>{children}</>;
  }

  const handleSimulatePayment = async () => {
    if (phone.length < 10) return;
    setIsProcessing(true);
    setStkSent(true);

    // Simulate STK Push duration (1.5 seconds)
    setTimeout(async () => {
      await unlockFeature(featureId);
      setIsProcessing(false);
      setStkSent(false);
    }, 1800);
  };

  return (
    <div className="relative min-h-[70vh] flex items-center justify-center p-4 sm:p-6">
      {/* Blurred background preview of the actual page */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 filter blur-[8px] select-none">
        {children}
      </div>

      {/* Subscription Paywall Overlay Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative z-20 w-full max-w-xl"
      >
        <Card className="rounded-[32px] border-2 border-slate-200/90 shadow-2xl bg-white/95 backdrop-blur-xl overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#0A2540] to-indigo-900 p-6 sm:p-8 text-white relative">
            <div className="flex items-center justify-between mb-3">
              <Badge className="bg-emerald-400 text-slate-900 font-extrabold text-[10px] tracking-wider uppercase px-2.5 py-0.5">
                {config.badge}
              </Badge>
              <span className="flex items-center gap-1.5 text-xs text-sky-200 font-semibold bg-white/10 px-3 py-1 rounded-full border border-white/15">
                <Lock size={12} className="text-amber-400" /> Premium Module
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-2">
              Unlock {config.name}
            </h3>
            <p className="text-sm text-slate-300 font-normal leading-relaxed">
              {config.description}
            </p>

            <div className="mt-4 pt-4 border-t border-white/10 flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">
                KES {config.priceKes.toLocaleString()}
              </span>
              <span className="text-xs text-sky-200 font-medium">
                / {config.period}
              </span>
            </div>
          </div>

          <CardContent className="p-6 sm:p-8 space-y-6">
            {/* Feature Highlights */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                What's included in this module:
              </p>
              <div className="grid grid-cols-1 gap-2">
                {config.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0 stroke-[2.5]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* M-Pesa STK Push Form */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                    <Smartphone size={13} />
                  </div>
                  <span className="text-xs font-bold text-emerald-950">
                    Instant M-Pesa STK Activation
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
                  Instant Access
                </span>
              </div>

              <div className="space-y-1.5">
                <Input
                  type="tel"
                  placeholder="+254 7XX XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isProcessing}
                  className="h-11 px-4 text-sm font-semibold bg-white border-emerald-200 rounded-xl focus-visible:ring-emerald-500/20 focus-visible:border-emerald-600"
                />
              </div>

              <Button
                type="button"
                onClick={handleSimulatePayment}
                disabled={isProcessing || phone.trim().length < 10}
                className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md gap-2 transition-all active:scale-[0.98]"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>{stkSent ? "Enter M-Pesa PIN on phone..." : "Sending STK Push..."}</span>
                  </>
                ) : (
                  <>
                    <span>Pay KES {config.priceKes.toLocaleString()} & Unlock</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium">
              <ShieldCheck size={14} className="text-slate-400" />
              <span>Official Safaricom M-Pesa Gateway · Cancel anytime</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
