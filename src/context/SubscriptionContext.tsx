import React, { createContext, useContext, useState, useEffect } from "react";
import { notify } from "@/lib/notify";

export interface PremiumFeatureConfig {
  id: string;
  name: string;
  description: string;
  priceKes: number;
  period: "term" | "year" | "one-time";
  targetRole: "admin" | "teacher" | "parent" | "all";
  badge: string;
  highlights: string[];
}

export const MODULAR_PREMIUM_CATALOG: Record<string, PremiumFeatureConfig> = {
  // Admin Features
  nemis_sync: {
    id: "nemis_sync",
    name: "NEMIS & CBEIS Government Sync",
    description: "Automated Ministry of Education portal sync with UPI validation and compliance exports.",
    priceKes: 4500,
    period: "term",
    targetRole: "admin",
    badge: "GOV SYNC",
    highlights: [
      "1-Click NEMIS/CBEIS export format",
      "UPI & Birth Certificate duplicate check",
      "Official Ministry upload ledger"
    ]
  },
  ai_timetable: {
    id: "ai_timetable",
    name: "AI Smart Timetable Generator",
    description: "Automatic constraint-solving schedule engine with zero teacher & room collisions.",
    priceKes: 3500,
    period: "term",
    targetRole: "admin",
    badge: "AI ENGINE",
    highlights: [
      "Zero double-booking guarantee",
      "Teacher subject specializations matching",
      "Export PDF & printable school wall charts"
    ]
  },

  // Teacher Features
  ai_broadsheet: {
    id: "ai_broadsheet",
    name: "AI Broadsheet & PDF Mark Scanner",
    description: "Instant paper mark slip scan & automatic KCSE/CBC grade extraction to student report cards.",
    priceKes: 2500,
    period: "term",
    targetRole: "teacher",
    badge: "OCR AI",
    highlights: [
      "Scan PDF/JPEG physical mark sheets",
      "Auto-maps scores to student admission numbers",
      "1-Click publish to Parent & Student portal"
    ]
  },
  cbc_schemes: {
    id: "cbc_schemes",
    name: "KICD CBC Scheme & Lesson Planner",
    description: "Automated Curriculum Design tool for Kenyan CBC strands, substrands, and lesson objectives.",
    priceKes: 1800,
    period: "term",
    targetRole: "teacher",
    badge: "CBC PRO",
    highlights: [
      "Pre-loaded KICD competencies & core values",
      "Termly scheme of work generator",
      "Automated formative assessment rubrics"
    ]
  },

  // Parent / Student Features
  mpesa_instant: {
    id: "mpesa_instant",
    name: "Instant M-Pesa STK Push & Sealed Receipts",
    description: "Instant phone STK payment push with immediate school clearance receipt & anti-fraud QR seal.",
    priceKes: 350,
    period: "term",
    targetRole: "parent",
    badge: "INSTANT PAY",
    highlights: [
      "No bank queues or manual slip verification",
      "Instant tamper-proof digital receipt with school stamp",
      "Real-time SMS confirmation to guardian"
    ]
  },
  digital_vault: {
    id: "digital_vault",
    name: "Permanent Student Document Vault",
    description: "Cloud-secure lifetime digital vault for KCPE/KCSE certificates, leaving letters, and medical logs.",
    priceKes: 500,
    period: "year",
    targetRole: "parent",
    badge: "SECURE VAULT",
    highlights: [
      "Encrypted cloud document vault",
      "Instant share with scholarship & bursary boards",
      "Permanent historical transcripts archive"
    ]
  }
};

interface SubscriptionContextType {
  unlockedFeatures: string[];
  isFeatureUnlocked: (featureId: string) => boolean;
  unlockFeature: (featureId: string, paymentRef?: string) => Promise<{ success: boolean }>;
  lockFeature: (featureId: string) => void;
  resetToDefault: () => void;
}

const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [unlockedFeatures, setUnlockedFeatures] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("educore_unlocked_features");
      if (stored) return JSON.parse(stored);
    } catch (_) {}
    return []; // Free tier by default
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("educore_unlocked_features", JSON.stringify(unlockedFeatures));
    }
  }, [unlockedFeatures]);

  const isFeatureUnlocked = (featureId: string): boolean => {
    return unlockedFeatures.includes(featureId);
  };

  const unlockFeature = async (featureId: string, paymentRef = `MPESA-${Date.now().toString().slice(-6)}`) => {
    const config = MODULAR_PREMIUM_CATALOG[featureId];
    if (!config) return { success: false };

    // Simulate instant activation
    setUnlockedFeatures(prev => Array.from(new Set([...prev, featureId])));
    
    // Persist payment receipt in transaction history
    if (typeof window !== "undefined") {
      try {
        const history = JSON.parse(localStorage.getItem("educore_subscription_payments") || "[]");
        history.unshift({
          featureId,
          featureName: config.name,
          amount: config.priceKes,
          reference: paymentRef,
          paidAt: new Date().toISOString(),
          status: "completed"
        });
        localStorage.setItem("educore_subscription_payments", JSON.stringify(history));
      } catch (_) {}
    }

    notify.success(
      "Feature Unlocked!",
      `${config.name} is now active on your school portal.`
    );

    return { success: true };
  };

  const lockFeature = (featureId: string) => {
    setUnlockedFeatures(prev => prev.filter(f => f !== featureId));
  };

  const resetToDefault = () => {
    setUnlockedFeatures([]);
  };

  return (
    <SubscriptionContext.Provider
      value={{
        unlockedFeatures,
        isFeatureUnlocked,
        unlockFeature,
        lockFeature,
        resetToDefault
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error("useSubscription must be used within a SubscriptionProvider");
  }
  return ctx;
}
