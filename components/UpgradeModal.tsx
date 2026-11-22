"use client";

import { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Check,
  Zap,
  Shield,
  ArrowRight,
  Loader2,
  CreditCard,
  QrCode,
  AlertTriangle,
  Receipt,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { initiateRazorpayPayment } from "@/lib/razorpay";
import { api } from "@/lib/api";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  defaultCycle?: "monthly" | "yearly";
}

const GST_RATE = 0.18; // 18% Statutory GST

export function UpgradeModal({ isOpen, onClose, reason, defaultCycle = "monthly" }: UpgradeModalProps) {
  const { user, refreshUser, upgradeToPro } = useAuth();
  const [loading, setLoading] = useState(false);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(defaultCycle);
  const [paymentMode, setPaymentMode] = useState<"upi" | "card">("upi");
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [exchangeRate, setExchangeRate] = useState<number>(86.5); // Live dynamic Forex rate

  // Fetch real-time market exchange rate on mount (never hardcoded)
  useEffect(() => {
    let isMounted = true;
    const fetchLiveRate = async () => {
      try {
        const res = await api.get("/payment/exchange-rate");
        if (res.data?.rate && isMounted) {
          setExchangeRate(Number(res.data.rate));
          return;
        }
      } catch (err) {
        // Fallback to direct financial market feed
        try {
          const directRes = await fetch("https://open.er-api.com/v6/latest/USD");
          if (directRes.ok) {
            const data = await directRes.json();
            if (data?.rates?.INR && isMounted) {
              setExchangeRate(Number(data.rates.INR.toFixed(2)));
            }
          }
        } catch {
          // Keep current state
        }
      }
    };
    if (isOpen) {
      fetchLiveRate();
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const basePriceUsd = billingCycle === "monthly" ? 9 : 59;

  // Dynamic INR Calculation based on live market rate with 18% GST
  const inrBase = Math.round(basePriceUsd * exchangeRate);
  const inrGst = Math.round(inrBase * GST_RATE);
  const inrTotal = inrBase + inrGst;

  // USD Calculation with 18% GST
  const usdGst = +(basePriceUsd * GST_RATE).toFixed(2);
  const usdTotal = +(basePriceUsd + usdGst).toFixed(2);

  const displayTotal = paymentMode === "upi" ? `₹${inrTotal.toLocaleString("en-IN")}` : `$${usdTotal}`;
  const displayBase = paymentMode === "upi" ? `₹${inrBase.toLocaleString("en-IN")}` : `$${basePriceUsd}`;
  const displayGst = paymentMode === "upi" ? `₹${inrGst.toLocaleString("en-IN")}` : `$${usdGst}`;

  const perMonthText =
    paymentMode === "upi"
      ? billingCycle === "monthly"
        ? `₹${inrTotal.toLocaleString("en-IN")} / month`
        : `~₹${Math.round(inrTotal / 12).toLocaleString("en-IN")}/mo (billed ₹${inrTotal.toLocaleString("en-IN")}/yr)`
      : billingCycle === "monthly"
      ? "$9 / mo"
      : "~$4.90 / mo (billed $59/yr)";

  const handleRazorpayCheckout = async () => {
    if (!user) {
      setErrorMessage("Please sign in first before upgrading.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    await initiateRazorpayPayment({
      plan: billingCycle,
      currency: paymentMode === "upi" ? "INR" : "USD",
      paymentMethod: paymentMode,
      user,
      onSuccess: async () => {
        setLoading(false);
        setSuccess(true);
        await refreshUser();
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 1800);
      },
      onError: (err: string) => {
        setLoading(false);
        setErrorMessage(err);
      },
    });
  };

  const handleDemoInstantUpgrade = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const ok = await upgradeToPro("pro");
      if (ok) {
        setSuccess(true);
        await refreshUser();
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 1200);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#0d0f18] p-5 sm:p-6 shadow-2xl transition-all relative max-h-[92vh] flex flex-col my-auto overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient background glow */}
        <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close upgrade modal"
          className="absolute top-4 right-4 z-20 rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.05] hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Content Container (Ensures nothing gets trimmed) */}
        <div className="overflow-y-auto pr-1 space-y-4">
          {/* Header */}
          <div className="text-left pr-8">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-400 mb-1.5">
              <Sparkles className="h-3 w-3" />
              <span>ResumeAI Pro Membership</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
              Unlock Unlimited ATS Intelligence
            </h3>
            <p className="mt-1 text-xs text-zinc-400 leading-snug">
              {reason || "Upgrade to Pro for 24 AI scans daily and tailored cover letters."}
            </p>
          </div>

          {/* Billing & Payment Mode Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {/* Billing Cycle Toggle */}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-zinc-400">Plan Duration:</span>
              <div className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`flex-1 rounded-lg py-1 text-xs font-semibold transition-all cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Monthly ($9)
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("yearly")}
                  className={`flex-1 rounded-lg py-1 text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    billingCycle === "yearly"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <span>Annual ($59)</span>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-1 text-[9px] font-bold text-emerald-300">
                    -45%
                  </span>
                </button>
              </div>
            </div>

            {/* Payment Method Toggle */}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-zinc-400">Payment Currency:</span>
              <div className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setPaymentMode("upi")}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1 text-xs font-semibold transition-all cursor-pointer ${
                    paymentMode === "upi"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5 text-emerald-400" />
                  <span>UPI (₹ INR)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode("card")}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1 text-xs font-semibold transition-all cursor-pointer ${
                    paymentMode === "card"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Card ($ USD)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Price Card */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 relative overflow-hidden">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl sm:text-3xl font-black text-white">
                  {displayTotal}
                </span>
                <span className="text-xs text-zinc-400 ml-1.5">
                  {perMonthText}
                </span>
              </div>
              <span className="rounded-full bg-indigo-500/20 border border-indigo-500/40 px-2 py-0.5 text-[10px] font-bold text-indigo-300 shadow-sm">
                Razorpay Secured
              </span>
            </div>

            {/* Itemized 18% GST Tax Receipt Box */}
            <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                <span className="flex items-center gap-1">
                  <Receipt className="h-3 w-3 text-zinc-500" />
                  <span>Base Plan ({paymentMode === "upi" ? `Live Forex ₹${exchangeRate}/$` : "USD"}):</span>
                </span>
                <span className="font-semibold text-zinc-200">{displayBase}</span>
              </div>
              <div className="flex items-center justify-between text-emerald-400 font-medium text-[11px]">
                <span>+ Statutory 18% GST (CGST 9% + SGST 9% / IGST):</span>
                <span>+{displayGst}</span>
              </div>
              <div className="pt-1.5 border-t border-white/10 flex items-center justify-between font-bold text-xs text-white">
                <span>Total Payable Amount:</span>
                <span className="text-indigo-400 text-sm">{displayTotal}</span>
              </div>
            </div>

            <div className="mt-3.5 space-y-2 text-xs text-zinc-300">
              <div className="flex items-center gap-2">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span className="font-semibold text-white">
                  24 AI ATS Match Scans Daily
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span>AI Tailored Cover Letter Generator for every role</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span>Cloud Multi-device sync & full scan vault</span>
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action Button */}
          {success ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25">
              <Check className="h-4 w-4" />
              <span>Payment Verified! You are now PRO 🎉</span>
            </div>
          ) : !user ? (
            <div className="space-y-1.5">
              <a
                href="/login?redirect=/pricing"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 transition-all cursor-pointer"
              >
                <span>Sign In to Continue</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <p className="text-center text-[10px] text-zinc-500">
                Sign in so your Pro subscription is linked to your account.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={handleRazorpayCheckout}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Opening Razorpay...</span>
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 fill-white" />
                    <span>
                      Pay {displayTotal} with {paymentMode === "upi" ? "UPI" : "Card"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDemoInstantUpgrade}
                className="w-full text-center text-[10px] text-zinc-500 hover:text-indigo-400 transition-colors py-1 cursor-pointer"
              >
                (Or click here for Instant Test Sandbox Activation)
              </button>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-500 pb-1">
            <Shield className="h-3 w-3 text-zinc-400" />
            <span>Secured by Razorpay. 100% encrypted & verified.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
