"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Sparkles,
  Zap,
  Shield,
  ArrowRight,
  HelpCircle,
  Lock,
  Calendar,
  Clock,
  Star,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UpgradeModal } from "@/components/UpgradeModal";
import { api } from "@/lib/api";
import { Subscription } from "@/types";

export default function PricingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [showModal, setShowModal] = useState(false);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  const isPro = user?.plan === "pro";

  useEffect(() => {
    if (user) {
      api
        .get("/payment/subscription")
        .then((res) => {
          if (res.data?.subscription) {
            setSubscription(res.data.subscription);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleProUpgradeClick = () => {
    if (!user) {
      router.push("/login?redirect=/pricing");
      return;
    }
    setShowModal(true);
  };

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Ambient background glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 -z-10 h-96 w-[600px] rounded-full bg-gradient-to-tr from-indigo-600/15 via-purple-600/15 to-transparent blur-[120px] pointer-events-none" />

      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-4 backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span>Simple, Transparent Pricing</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">
          Invest in Your <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">Next Career Move</span>
        </h1>
        <p className="mt-4 text-base sm:text-lg text-zinc-400">
          Land 3x more interviews by optimizing your resume directly for automated ATS screening systems with precision AI intelligence.
        </p>

        {/* Active Subscription Status Banner */}
        {isPro && (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 shadow-lg shadow-emerald-500/5 backdrop-blur-xl text-left">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/30">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">
                      {subscription?.billingCycle === "yearly" ? "ResumeAI Pro Annual" : "ResumeAI Pro Monthly"}
                    </h3>
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                      {subscription?.status || "Active"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {subscription?.expiresAtFormatted ? (
                      <>
                        Expires on <strong className="text-zinc-200">{subscription.expiresAtFormatted}</strong>
                        {typeof subscription.daysRemaining === "number" && (
                          <span className="text-emerald-400 font-semibold ml-1.5">
                            ({subscription.daysRemaining} days remaining)
                          </span>
                        )}
                      </>
                    ) : user?.proExpiresAt ? (
                      <>
                        Expires on{" "}
                        <strong className="text-zinc-200">
                          {new Date(user.proExpiresAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </strong>
                      </>
                    ) : (
                      "24 AI resume scans daily and tailored cover letters active."
                    )}
                  </p>
                </div>
              </div>
              <div className="text-xs font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-center">
                {subscription?.amountFormatted || "$9/mo"}
              </div>
            </div>
          </div>
        )}

        {/* Billing Toggle */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <div className="inline-flex rounded-2xl bg-white/[0.04] border border-white/10 p-1 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-xl px-5 py-2 text-xs font-bold transition-all cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={`rounded-xl px-5 py-2 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                billingCycle === "yearly"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <span>Annual Billing</span>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                Save 25%
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 max-w-4xl mx-auto items-stretch">
        {/* Free Plan */}
        <div className="glass-panel rounded-3xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur-xl flex flex-col justify-between hover:border-white/20 transition-all">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Starter Free</h3>
              <span className="rounded-full bg-white/[0.05] border border-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
                Free Forever
              </span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">
              For candidates exploring ATS keyword alignment for their first job applications.
            </p>

            <div className="mt-6 flex items-baseline">
              <span className="text-4xl font-black text-white">$0</span>
              <span className="text-xs text-zinc-500 ml-1.5">/ forever</span>
            </div>

            <ul className="mt-8 space-y-3.5 text-xs text-zinc-300">
              <li className="flex items-center gap-3">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span><strong className="text-white">3 Free AI Resume Scans / month</strong> (Sign in required)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Overall ATS Match Score (0–100%)</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Missing keywords & matched skills list</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Kanban Job Application Tracker</span>
              </li>
              <li className="flex items-center gap-3 text-zinc-600 line-through">
                <span className="h-4 w-4 flex items-center justify-center font-bold">✕</span>
                <span>24 scans daily</span>
              </li>
              <li className="flex items-center gap-3 text-zinc-600 line-through">
                <span className="h-4 w-4 flex items-center justify-center font-bold">✕</span>
                <span>AI Tailored Cover Letter Generator</span>
              </li>
            </ul>
          </div>

          <div className="mt-8">
            <Link
              href={!user ? "/login?redirect=/upload" : "/upload"}
              className="flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] py-3 text-xs font-bold text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-all"
            >
              {!user ? "Sign In for 3 Free Scans / Month" : !isPro ? "Current Plan" : "Included in Pro"}
            </Link>
          </div>
        </div>

        {/* Pro Plan */}
        <div className="relative rounded-3xl border-2 border-indigo-500/50 bg-gradient-to-b from-[#121422] to-[#0a0b12] p-8 shadow-2xl shadow-indigo-500/10 backdrop-blur-xl flex flex-col justify-between overflow-hidden">
          {/* Subtle Pro top badge */}
          <div className="absolute top-0 right-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-black tracking-wider uppercase px-4 py-1.5 rounded-bl-2xl shadow-md">
            Recommended
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>ResumeAI Pro</span>
                <Sparkles className="h-4 w-4 text-indigo-400" />
              </h3>
            </div>
            <p className="mt-2 text-xs text-zinc-400">
              For active job hunters applying to competitive roles who need every interview advantage.
            </p>

            <div className="mt-6 flex items-baseline">
              <span className="text-4xl font-black text-indigo-400">
                {billingCycle === "monthly" ? "$9" : "$59"}
              </span>
              <span className="text-xs text-zinc-500 ml-1.5">
                {billingCycle === "monthly" ? "/ month" : "/ year (~$4.90/mo)"}
              </span>
            </div>

            <ul className="mt-8 space-y-3.5 text-xs text-zinc-200">
              <li className="flex items-center gap-3 font-semibold">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span><strong className="text-white">24 AI Resume Scans Daily</strong></span>
              </li>
              <li className="flex items-center gap-3">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span><strong className="text-white">AI Tailored Cover Letter Generator</strong> for every role</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span>Targeted CAR (Context-Action-Result) bullet point rewrites</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span>Cloud Multi-device sync & full scan vault</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <span>Priority queue processing & zero waiting</span>
              </li>
            </ul>
          </div>

          <div className="mt-8">
            {isPro ? (
              <div className="space-y-2">
                <div className="flex w-full items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/40 py-3 text-xs font-bold text-emerald-300">
                  <Check className="h-4 w-4 mr-1.5" />
                  <span>You are on Pro</span>
                </div>
                {(subscription?.expiresAtFormatted || user?.proExpiresAt) && (
                  <p className="text-center text-[11px] font-semibold text-emerald-400">
                    Expires: {subscription?.expiresAtFormatted || new Date(user!.proExpiresAt!).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleProUpgradeClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Zap className="h-4 w-4 fill-white" />
                <span>{!user ? "Sign In to Upgrade to Pro" : "Upgrade to Pro Now"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Trust Proof row */}
      <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto text-center">
        <div className="glass-panel p-4 rounded-2xl border border-white/5 bg-white/[0.02]">
          <div className="text-xl font-black text-white">99.8%</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">ATS Algorithm Precision</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/5 bg-white/[0.02]">
          <div className="text-xl font-black text-white">24/Day</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">Daily Pro Scans</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/5 bg-white/[0.02]">
          <div className="text-xl font-black text-white">&lt; 2.4s</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">Analysis Latency</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl border border-white/5 bg-white/[0.02]">
          <div className="text-xl font-black text-white">100%</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">Razorpay Encrypted</div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="mt-20 max-w-3xl mx-auto">
        <h3 className="text-2xl font-bold text-center text-white mb-8">
          Frequently Asked Questions
        </h3>

        <div className="space-y-4">
          <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-xl">
            <h4 className="font-bold text-sm text-white">
              Why do I need to sign in for free scans?
            </h4>
            <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
              Signing in connects your usage to your account and tracks your 3 free monthly scans cleanly across devices, resetting on the 1st of each month.
            </p>
          </div>

          <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-xl">
            <h4 className="font-bold text-sm text-white">
              Can I cancel my Pro subscription anytime?
            </h4>
            <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
              Yes, absolutely. There are no long-term contracts. You can cancel with a single click and retain Pro benefits until the end of your billing cycle.
            </p>
          </div>

          <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-xl">
            <h4 className="font-bold text-sm text-white">
              How do I know when my subscription expires?
            </h4>
            <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
              Your exact subscription renewal or expiration date and remaining days are tracked in real time and displayed at the top of this Pricing page and on your Dashboard.
            </p>
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        defaultCycle={billingCycle}
      />
    </div>
  );
}
