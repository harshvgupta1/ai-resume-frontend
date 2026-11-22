"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, FileText, LayoutDashboard, Briefcase, LogOut, User as UserIcon, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowConfirmLogout(false);
      }
    };
    if (showConfirmLogout) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showConfirmLogout]);

  const handleConfirmLogout = () => {
    setShowConfirmLogout(false);
    logout();
    router.push("/login");
  };

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/upload", label: "Analyze Resume", icon: FileText },
    { href: "/tracker", label: "Job Tracker", icon: Briefcase },
    { href: "/pricing", label: "Pricing", icon: Sparkles },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#090a0f]/80 backdrop-blur-xl shadow-lg shadow-black/30">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3 font-bold text-lg tracking-tight group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 group-hover:scale-105 transition-all">
              <Sparkles className="h-5 w-5" />
              <div className="absolute inset-0 rounded-xl bg-indigo-400/20 blur-sm pointer-events-none" />
            </div>
            <div className="flex flex-col">
              <span className="bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent font-black tracking-tight text-xl leading-none">
                ResumeAI
              </span>
              <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase mt-0.5">
                ATS Screener
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-white/15 text-white shadow-sm border border-white/15"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <div className="flex items-center gap-2 sm:gap-3">
                {user.plan !== "pro" && (
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/40 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 px-3 py-1.5 text-xs font-bold text-indigo-300 hover:border-indigo-400 hover:text-white transition-all shadow-sm"
                  >
                    <Zap className="h-3.5 w-3.5 fill-indigo-400 text-indigo-400" />
                    <span className="hidden sm:inline">Upgrade to Pro</span>
                  </Link>
                )}

                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 shadow-inner">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-6 w-6 rounded-full object-cover ring-1 ring-white/20"
                    />
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-[10px] font-bold text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-zinc-200 hidden md:inline">
                    {user.name.split(" ")[0]}
                  </span>
                  {user.plan === "pro" && (
                    <span className="rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-2 py-0.5 text-[9px] font-black text-amber-950 uppercase tracking-wider shadow-sm">
                      PRO
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowConfirmLogout(true)}
                  title="Sign Out"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/upload"
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] transition-all"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Get Started</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

    {/* Sign Out Confirmation Modal — rendered outside <header> so it's truly full-screen centered */}
    {showConfirmLogout && (
      <div
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={() => setShowConfirmLogout(false)}
      >
        <div
          className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400 mb-4 shadow-sm">
              <LogOut className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Sign Out?
            </h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Are you sure you want to sign out of ResumeAI? You will need to sign in again to access your resume analyses and job tracker.
            </p>

            <div className="mt-6 flex w-full items-center gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmLogout(false)}
                className="flex-1 rounded-xl border border-zinc-200 bg-white py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 shadow-md shadow-red-600/20 transition-all cursor-pointer"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
