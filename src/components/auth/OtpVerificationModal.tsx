import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ShieldCheck, Mail, Phone, RefreshCw, ArrowRight, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { sendOtpCode as supabaseSendOtp, verifyOtpCode as supabaseVerifyOtp } from "@/lib/supabase";

interface OtpVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  phone?: string;
  onSuccess: () => void;
  isSignup?: boolean;
}

export default function OtpVerificationModal({
  isOpen,
  onClose,
  email,
  phone,
  onSuccess,
  isSignup = false,
}: OtpVerificationModalProps) {
  const { toast } = useToast();
  const [channel, setChannel] = useState<"email" | "phone">("email");
  const [otp, setOtp] = useState<string[]>(Array(8).fill(""));
  const [generatedCode, setGeneratedCode] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState(30);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Generate OTP & start countdown on modal open
  useEffect(() => {
    if (isOpen) {
      handleSendOtp(channel);
    } else {
      setOtp(Array(8).fill(""));
      setError(null);
      setIsVerified(false);
    }
  }, [isOpen]);

  // Countdown timer effect
  useEffect(() => {
    let interval: any = null;
    if (isOpen && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, timer]);

  // Verify via Supabase Auth
  async function handleSendOtp(selectedChannel: "email" | "phone") {
    setLoading(true);
    setError(null);
    setTimer(30);

    const targetDestination = selectedChannel === "email" ? email : (phone || "+254 712 345 678");

    try {
      let userData = {};
      if (isSignup) {
        const rawPending = localStorage.getItem("educore_pending_registration");
        if (rawPending) {
          try {
            userData = JSON.parse(rawPending).userData || {};
          } catch(e) {}
        }
      }

      const { data, error } = await supabaseSendOtp(targetDestination, selectedChannel, userData);
      
      if (error) {
        throw new Error(error.message);
      }
      
      toast({
        title: selectedChannel === "email" ? "✉️ OTP Sent via Email" : "💬 OTP Sent via Phone (SMS)",
        description: "Please check your inbox or messages for the code.",
        duration: 8000,
      });
    } catch (err: any) {
      setError(err.message || "Failed to send OTP code. Please check your Supabase Auth configuration.");
    } finally {
      setLoading(false);
    }
  }
  function handleChannelSwitch(newChannel: "email" | "phone") {
    if (newChannel === channel) return;
    setChannel(newChannel);
    setOtp(Array(8).fill(""));
    setError(null);
    handleSendOtp(newChannel);
  }

  function handleInputChange(index: number, value: string) {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError(null);

    // Auto-advance to next input box
    if (value && index < 7) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim().slice(0, 8);
    if (/^\d{8}$/.test(pastedData)) {
      setOtp(pastedData.split(""));
      inputRefs.current[7]?.focus();
    }
  }

  async function handleVerify() {
    const enteredCode = otp.join("");
    if (enteredCode.length < 8) {
      setError("Please enter the complete 8-digit OTP code.");
      return;
    }

    setVerifying(true);
    setError(null);

    try {
      const targetDestination = channel === "email" ? email : (phone || "+254 712 345 678");

      // Verify against Supabase 
      const { error: supaErr } = await supabaseVerifyOtp(targetDestination, enteredCode, channel, isSignup);
      
      if (supaErr) {
        throw new Error(supaErr.message || "Invalid OTP verification code. Please check and try again.");
      }

      setIsVerified(true);
      toast({
        title: "Access Confirmed 🎉",
        description: "OTP verified successfully. Redirecting to your dashboard...",
      });

      setTimeout(() => {
        onSuccess();
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Verification failed. Invalid OTP code.");
      setIsVerified(false);
    } finally {
      setVerifying(false);
    }
  }

  const maskedEmail = email
    ? email.replace(/(.{2})(.*)(?=@)/, (_, a, b) => a + "*".repeat(b.length))
    : "user@shule.go.ke";

  const maskedPhone = phone
    ? phone.replace(/(\+\d{3}\s?\d{3})(\d{3})(\d{3})/, "$1 *** $3")
    : "+254 7** *** **8";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[460px] p-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="size-10 rounded-lg bg-muted flex items-center justify-center text-foreground">
              <KeyRound size={18} strokeWidth={1.75} />
            </div>
            <Badge variant="outline" className="uppercase tracking-wider text-[10px]">
              Two-Factor Auth
            </Badge>
          </div>

          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Confirm Your Identity</DialogTitle>
            <DialogDescription>
              Enter the 8-digit confirmation code sent to your choice of communication channel.
            </DialogDescription>
          </DialogHeader>

          {/* Delivery Channel Selector */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-muted rounded-lg">
            <Button
              type="button"
              variant={channel === "email" ? "outline" : "ghost"}
              size="sm"
              onClick={() => handleChannelSwitch("email")}
              className={cn(
                "h-9 text-xs font-semibold",
                channel === "email" ? "bg-background shadow-sm" : "text-muted-foreground"
              )}
            >
              <Mail size={14} />
              <span className="truncate">Email ({maskedEmail.split("@")[0]})</span>
            </Button>
            <Button
              type="button"
              variant={channel === "phone" ? "outline" : "ghost"}
              size="sm"
              onClick={() => handleChannelSwitch("phone")}
              className={cn(
                "h-9 text-xs font-semibold",
                channel === "phone" ? "bg-background shadow-sm" : "text-muted-foreground"
              )}
            >
              <Phone size={14} />
              <span className="truncate">SMS ({maskedPhone})</span>
            </Button>
          </div>

          {/* OTP Digit Inputs */}
          <div className="flex items-center justify-between gap-1.5" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <Input
                key={idx}
                ref={(el) => { inputRefs.current[idx] = el; }}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleInputChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                aria-invalid={Boolean(error)}
                className="w-10 sm:w-11 h-12 text-center text-lg font-semibold px-0"
              />
            ))}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium flex items-center gap-2.5">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Success Banner */}
          {isVerified && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-sm font-medium flex items-center gap-2.5">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>OTP Verified! Redirecting to portal...</span>
            </div>
          )}

          {/* Resend Link & Timer */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Didn't receive code?</span>
            {timer > 0 ? (
              <Badge variant="secondary" className="font-mono text-xs">
                Resend in {timer}s
              </Badge>
            ) : (
              <Button
                type="button"
                variant="link"
                size="xs"
                onClick={() => handleSendOtp(channel)}
                disabled={loading}
              >
                <RefreshCw size={13} className={cn(loading && "animate-spin")} /> Resend Code
              </Button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={handleVerify}
              disabled={verifying || isVerified || otp.join("").length < 8}
              size="lg"
              className="w-full h-11 font-semibold"
            >
              {verifying ? (
                <>
                  <RefreshCw size={16} className="animate-spin" /> Verifying...
                </>
              ) : isVerified ? (
                <>
                  <CheckCircle2 size={16} /> Access Granted
                </>
              ) : (
                <>
                  Confirm Code <ArrowRight size={16} />
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              onClick={onClose}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
