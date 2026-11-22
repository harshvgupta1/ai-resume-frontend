"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { Sparkles, ArrowRight, Mail, Lock, AlertCircle, Loader2, Clock, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const isSessionExpired = searchParams.get("expired") === "true";

  const { loginWithGoogleCredential, loginWithEmail, user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // If already logged in, redirect
  useEffect(() => {
    if (user) {
      router.push(redirectTarget);
    }
  }, [user, router, redirectTarget]);

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) {
      setError("Google sign-in did not return a valid credential.");
      return;
    }

    setLoading(true);
    setError(null);

    const success = await loginWithGoogleCredential(credentialResponse.credential);
    setLoading(false);

    if (success) {
      router.push(redirectTarget);
    } else {
      setError("Failed to verify Google token with backend API.");
    }
  };

  const handleGoogleError = () => {
    setError("Google authentication was closed or encountered an error.");
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    setError(null);

    const success = await loginWithEmail(email);
    setLoading(false);

    if (success) {
      router.push(redirectTarget);
    } else {
      setError("Failed to sign in. Please try again.");
    }
  };

  return (
    <div className="relative w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#0d0f18]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl text-white overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 blur-3xl pointer-events-none" />

      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30">
          <Sparkles className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
          Welcome to ResumeAI
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          {redirectTarget.includes("upload")
            ? "Sign in to claim your 3 free AI resume scans"
            : redirectTarget.includes("pricing")
            ? "Sign in to unlock ResumeAI Pro"
            : "Sign in to your candidate account"}
        </p>
      </div>

      {isSessionExpired && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
          <Clock className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
          <div className="text-left space-y-0.5">
            <span className="font-bold block text-amber-200">Session Expired (24-Hour Policy)</span>
            <span className="text-[11px] text-amber-300/80 block leading-relaxed">
              For your account security, sessions expire every 24 hours. Please sign in again to continue.
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Official Google SSO Button */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            useOneTap
            theme="outline"
            size="large"
            shape="pill"
            text="continue_with"
          />
        </div>

        <div className="relative flex items-center justify-center py-1">
          <div className="w-full border-t border-white/10" />
          <span className="absolute bg-[#0d0f18] px-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
            OR
          </span>
        </div>
      </div>

      {/* Regular Email Form */}
      <form onSubmit={handleEmailSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <span>Continue with Email</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-xs text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link
          href={`/signup${redirectTarget !== "/dashboard" ? `?redirect=${encodeURIComponent(redirectTarget)}` : ""}`}
          className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          Sign up for free
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      {/* Ambient center glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-96 w-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />

      <Suspense fallback={<div className="text-sm text-zinc-500">Loading sign in...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
