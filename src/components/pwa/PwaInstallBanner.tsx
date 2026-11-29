import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Share, PlusSquare, Smartphone, CheckCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function PwaInstallBanner() {
  const { user } = useAuth();
  const location = useLocation();
  const hasChatbotFab = Boolean(
    user &&
      location.pathname !== "/login" &&
      location.pathname !== "/" &&
      location.pathname !== "/home"
  );

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // 1. Check if already installed in standalone mode (desktop or mobile)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://");

    if (isStandalone) {
      setInstalled(true);
      return;
    }

    // 2. Check if user dismissed banner recently (within past 24 hours)
    const dismissedAt = localStorage.getItem("educore_pwa_dismissed_at");
    if (dismissedAt) {
      const hoursSinceDismissed = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
      if (hoursSinceDismissed < 24) {
        return;
      }
    }

    // 3. Detect iOS device (Safari doesn't support beforeinstallprompt, requires Add to Home Screen instructions)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(userAgent) && !(window as any).MSStream;
    setIsIOS(isAppleDevice);

    // 4. Listen for Chrome/Edge/Android native prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // 5. Detect app installed event
    const handleAppInstalled = () => {
      setInstalled(true);
      setShowBanner(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    // 6. For iOS devices or browsers that don't emit prompt immediately, reveal banner gracefully after a brief delay
    const timer = setTimeout(() => {
      if (!isStandalone) {
        setShowBanner(true);
      }
    }, 2500);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      clearTimeout(timer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // Trigger native browser install dialog
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        setInstalled(true);
        setShowBanner(false);
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      // Show iOS step-by-step modal guide
      setShowIOSModal(true);
    } else {
      // Other browsers: show manual installation guidance dialog
      setShowIOSModal(true);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem("educore_pwa_dismissed_at", Date.now().toString());
  };

  if (installed || !showBanner) return null;

  return (
    <>
      <AnimatePresence>
        <motion.aside
          aria-label="Install EduCore Application"
          layout
          drag="y"
          dragConstraints={{ top: 0, bottom: 120 }}
          dragElastic={{ top: 0, bottom: 0.5 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 60 || info.velocity.y > 400) {
              handleDismiss();
            }
          }}
          initial={{ y: 80, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 80, opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className={cn(
            "fixed left-3 right-3 sm:left-auto sm:max-w-[430px] z-50 pointer-events-auto touch-pan-y",
            hasChatbotFab
              ? "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] sm:right-5"
              : "bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:right-6"
          )}
        >
          <Card size="sm" className="bg-[#0A2540] text-white ring-slate-700/60 shadow-lg relative overflow-hidden">
            <div className="flex items-center gap-3 relative z-10 px-4">
              {/* App Icon */}
              <div className="relative shrink-0">
                <div className="h-12 w-12 sm:h-13 sm:w-13 rounded-2xl bg-white/10 p-2 border border-white/20 flex items-center justify-center shadow-inner overflow-hidden">
                  <img
                    src="/favicon.png"
                    alt="EduCore Icon"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] text-white font-bold ring-2 ring-[#0A2540]">
                  ✓
                </span>
              </div>

              {/* Text Info */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-[13px] sm:text-[14px] font-black tracking-tight text-white truncate">
                    Install EduCore App
                  </h4>
                  <Badge variant="outline" className="hidden xs:inline-flex text-[9px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/20 border-emerald-400/30">
                    Fast & Offline
                  </Badge>
                </div>
                <p className="text-[11px] sm:text-[12px] text-indigo-200/80 leading-snug line-clamp-2 mt-0.5 font-normal">
                  Add to home screen for instant access to marks, fees, and timetables.
                </p>
              </div>

              {/* Dismiss Button */}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={handleDismiss}
                aria-label="Dismiss banner"
                className="shrink-0 text-indigo-200/60 hover:text-white hover:bg-white/10"
              >
                <X size={17} />
              </Button>
            </div>

            {/* Action Bar */}
            <div className="mt-1 pt-3 px-4 border-t border-white/10 flex items-center justify-between gap-2 relative z-10">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-emerald-300 font-semibold">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>Zero download size</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
                  className="text-[11px] font-bold text-indigo-200 hover:text-white hover:bg-white/10"
                >
                  Not now
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleInstallClick}
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-[#0A2540] font-black text-[12px] sm:text-[12.5px] shadow-md shadow-emerald-950/40 gap-1.5 shrink-0 border-0"
                >
                  <Download size={13} strokeWidth={2.5} />
                  <span>Install App</span>
                </Button>
              </div>
            </div>
          </Card>
        </motion.aside>
      </AnimatePresence>

      {/* iOS / Safari / Manual Add to Home Screen Instructions Modal */}
      <Dialog open={showIOSModal} onOpenChange={setShowIOSModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-[#0A2540] p-2 flex items-center justify-center text-white shadow-md">
                <img src="/favicon.png" alt="EduCore" className="h-full w-full object-contain" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900">Install EduCore</DialogTitle>
                <DialogDescription className="text-xs text-slate-500">Quick 2-step setup</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <p className="text-xs text-slate-600 leading-relaxed">
            To install EduCore on your {isIOS ? "iPhone or iPad" : "browser"} and use it just like a native app:
          </p>

          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <Share size={16} />
              </div>
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900">1. Tap the Share button</span>
                <p className="text-[11px] text-slate-500">Located in your browser toolbar (bottom or top)</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <PlusSquare size={16} />
              </div>
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900">2. Select "Add to Home Screen"</span>
                <p className="text-[11px] text-slate-500">Scroll down and tap <span className="font-semibold text-slate-900">Add to Home Screen</span></p>
              </div>
            </div>
          </div>

          <Button
            type="button"
            onClick={() => setShowIOSModal(false)}
            className="w-full h-11 bg-[#0A2540] hover:bg-[#0A2540]/90 text-white font-bold text-xs shadow-md gap-2"
          >
            <CheckCircle size={15} />
            <span>Got It, Thanks!</span>
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default PwaInstallBanner;

