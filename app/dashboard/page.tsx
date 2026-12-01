"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Briefcase,
  TrendingUp,
  CheckCircle,
  ArrowUpRight,
  Plus,
  X,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Trash2,
  Cloud,
  Search,
  Copy,
  Check,
  Calendar,
  Lock,
  ArrowRight,
} from "lucide-react";
import { ResumeScan, JobApplication } from "@/types";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [scans, setScans] = useState<ResumeScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState<ResumeScan | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [appStats, setAppStats] = useState({ active: 0, interviews: 0 });

  useEffect(() => {
    if (authLoading) return;

    if (user) {
      // Authenticated user: fetch saved analyses from Cloud SQL backend
      api
        .get("/ai/history")
        .then((res) => {
          if (Array.isArray(res.data)) {
            setScans(res.data);
          }
        })
        .catch((err) => {
          console.warn("Could not fetch remote scans from /api/ai/history:", err?.message);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      // Unauthenticated / guest user: load strictly from localStorage
      try {
        const stored = localStorage.getItem("resume_scans");
        if (stored) {
          const parsed = JSON.parse(stored);
          setScans(Array.isArray(parsed) ? parsed : []);
        } else {
          setScans([]);
        }
      } catch (e) {
        console.warn("Error reading local scans", e);
        setScans([]);
      }
      setLoading(false);
    }

    // Read stored job tracker applications to compute active & interviews stats
    try {
      const storedJobs = localStorage.getItem("job_applications");
      if (storedJobs) {
        const jobs: JobApplication[] = JSON.parse(storedJobs);
        const active = jobs.filter((j) => j.status === "applied" || j.status === "interviewing").length;
        const interviews = jobs.filter((j) => j.status === "interviewing" || j.status === "offered").length;
        setAppStats({ active, interviews });
      }
    } catch (e) {}
  }, [user, authLoading]);

  const handleDeleteScan = async (scanId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this scan?")) return;

    // Remove from UI state
    setScans((prev) => prev.filter((s) => s.id !== scanId));

    // Remove from localStorage
    try {
      const stored = localStorage.getItem("resume_scans");
      if (stored) {
        const parsed: ResumeScan[] = JSON.parse(stored);
        localStorage.setItem("resume_scans", JSON.stringify(parsed.filter((s) => s.id !== scanId)));
      }
    } catch (err) {}

    // If authenticated, also delete from MySQL
    if (user) {
      try {
        await api.delete(`/ai/history/${scanId}`);
      } catch (err) {
        console.warn("Could not delete from backend:", err);
      }
    }
  };

  const handleCopyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Close details modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedScan(null);
      }
    };
    if (selectedScan) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedScan]);

  const totalScans = scans.length;
  const avgAtsScore =
    scans.length > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.matchScore, 0) / scans.length)
      : 84;

  const filteredScans = scans.filter((s) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.targetRole.toLowerCase().includes(q) ||
      (s.fileName && s.fileName.toLowerCase().includes(q))
    );
  });

  if (authLoading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        <span className="text-xs font-semibold uppercase tracking-widest">Verifying Session...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <div className="glass-panel rounded-3xl border border-white/10 bg-white/[0.03] p-8 sm:p-10 text-center space-y-5 shadow-2xl backdrop-blur-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Sign In to View Your Dashboard
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed max-w-md mx-auto">
            Authentication is required to access your saved resume analyses and claim your{" "}
            <strong className="text-indigo-300">3 free uses/month</strong>.
          </p>
          <div className="pt-2 space-y-3">
            <Link
              href="/login?redirect=/dashboard"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:brightness-110 transition-all"
            >
              <span>Sign In to Claim 3 Free Scans / Month</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/pricing" className="inline-block text-xs font-semibold text-zinc-400 hover:text-indigo-400">
              View Pro Subscription Plans →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Ambient background glow */}
      <div className="absolute top-10 left-1/3 -z-10 h-72 w-72 rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute top-36 right-1/4 -z-10 h-80 w-80 rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-2.5 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>Candidate Intelligence Vault</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Analytics & <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">Resume Vault</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 max-w-xl">
            Real-time breakdown of stored resume compatibility, ATS scores, and target roles synced across devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user?.plan === "pro" && (
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20 transition-all backdrop-blur-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              <span>PRO Active</span>
              {user.proExpiresAt && (
                <span className="text-[11px] font-normal text-amber-400/80">
                  • Expires {new Date(user.proExpiresAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              )}
            </Link>
          )}

          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 active:scale-[0.98] transition-all"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>New Scan</span>
          </Link>
        </div>
      </div>

      {/* Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Scans</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-white">{totalScans}</div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <Cloud className="h-3 w-3" />
            <span>Cloud Vault Synced</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Avg ATS Score</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{avgAtsScore}%</span>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              Strong
            </span>
          </div>
          <div className="mt-1 text-xs text-zinc-500">Across all role evaluations</div>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Active Applications</span>
            <div className="h-8 w-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Briefcase className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-white">{appStats.active}</div>
          <div className="mt-1 text-xs text-zinc-500">Tracked in Kanban board</div>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Interview Calls</span>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <CheckCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-amber-400">{appStats.interviews}</div>
          <div className="mt-1 text-xs text-zinc-500">Active evaluation rounds</div>
        </div>
      </div>

      {/* Recent Scans Table / Vault */}
      <div className="rounded-2xl border border-white/10 bg-[#0d0f18]/80 shadow-xl backdrop-blur-xl overflow-hidden">
        <div className="border-b border-white/5 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-base text-white">All Resume Analyses</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {scans.length} scan{scans.length !== 1 ? "s" : ""} saved in your cloud vault
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search filter */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Search scans..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 sm:w-60 rounded-xl border border-white/10 bg-white/[0.04] py-1.5 pl-8 pr-3 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none transition-all"
              />
            </div>

            <Link
              href="/upload"
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              <span>Analyze another</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-16 text-zinc-400 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
            <span className="text-sm font-medium">Loading stored analyses...</span>
          </div>
        ) : scans.length === 0 ? (
          <div className="p-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/10 text-zinc-500 mb-3">
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="font-bold text-base text-white">No stored resume scans yet</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Run your first resume match scan to see real-time ATS compatibility scores and personalized recommendations.
            </p>
            <Link
              href="/upload"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Scan Resume Now</span>
            </Link>
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="p-12 text-center text-xs text-zinc-500">
            No scans match your search query &quot;{searchQuery}&quot;
          </div>
        ) : (
          <div className="divide-y divide-white/5 overflow-x-auto">
            {filteredScans.map((scan) => {
              const score = scan.matchScore || 0;
              const isHigh = score >= 75;
              const isMid = score >= 50;

              return (
                <div
                  key={scan.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-white">{scan.targetRole}</h3>
                      <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
                        <span className="font-medium text-zinc-300">{scan.fileName}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-zinc-500">
                          <Calendar className="h-3 w-3" />
                          <span>{scan.createdAt}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="text-right">
                      <div
                        className={`text-base font-black ${
                          isHigh ? "text-emerald-400" : isMid ? "text-amber-400" : "text-rose-400"
                        }`}
                      >
                        {scan.matchScore}%
                      </div>
                      <div className="text-[10px] text-zinc-500">{scan.verdict || "Match score"}</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedScan(scan)}
                      className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.08] hover:border-indigo-500/30 transition-all cursor-pointer"
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteScan(scan.id, e)}
                      title="Delete this scan"
                      className="rounded-xl p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Details Modal for Stored Scan */}
      {selectedScan && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setSelectedScan(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#0d0f18] p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Ambient Glow */}
            <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-white/5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-400 mb-2">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Stored ATS Intelligence Breakdown</span>
                </div>
                <h3 className="text-xl font-extrabold text-white">
                  {selectedScan.targetRole}
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  File: <span className="font-semibold text-zinc-300">{selectedScan.fileName}</span> • Scanned: {selectedScan.createdAt}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="rounded-xl p-2 text-zinc-400 hover:bg-white/[0.05] hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Score Banner with Radial Circle */}
            <div className="my-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 flex items-center justify-center">
                  <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="stroke-white/10 fill-none"
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className={`fill-none stroke-current transition-all duration-1000 ${
                        selectedScan.matchScore >= 75
                          ? "text-emerald-400"
                          : selectedScan.matchScore >= 50
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                      strokeWidth="8"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - selectedScan.matchScore / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute font-black text-sm text-white">
                    {selectedScan.matchScore}%
                  </span>
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">ATS Match Score</span>
                  <div className="text-lg font-bold text-white mt-0.5">
                    {selectedScan.matchScore >= 75 ? "Excellent ATS Alignment" : selectedScan.matchScore >= 50 ? "Moderate ATS Alignment" : "Requires Keyword Optimization"}
                  </div>
                </div>
              </div>

              <span
                className={`rounded-full px-3.5 py-1 text-xs font-bold border ${
                  selectedScan.matchScore >= 75
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    : selectedScan.matchScore >= 50
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                    : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                }`}
              >
                {selectedScan.verdict || (selectedScan.matchScore >= 75 ? "Strong Match" : "Moderate Match")}
              </span>
            </div>

            {/* Matching & Missing Skills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
                <h4 className="flex items-center gap-1.5 font-bold text-xs text-emerald-400 mb-2.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Matching Skills ({selectedScan.matchingSkills?.length || 0})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedScan.matchingSkills && selectedScan.matchingSkills.length > 0 ? (
                    selectedScan.matchingSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-300"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-zinc-500 italic">No specific skills listed</span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
                <h4 className="flex items-center gap-1.5 font-bold text-xs text-amber-400 mb-2.5">
                  <AlertTriangle className="h-4 w-4" />
                  Missing Keywords ({selectedScan.missingSkills?.length || 0})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedScan.missingSkills && selectedScan.missingSkills.length > 0 ? (
                    selectedScan.missingSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-[11px] font-medium text-amber-300"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-zinc-500 italic">No missing skills detected</span>
                  )}
                </div>
              </div>
            </div>

            {/* Recommended Edits */}
            {selectedScan.suggestedResumeEdits && selectedScan.suggestedResumeEdits.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 mb-6">
                <h4 className="font-bold text-xs uppercase tracking-wider text-zinc-400 mb-2.5">
                  Recommended Edits for ATS Optimization
                </h4>
                <div className="space-y-2">
                  {selectedScan.suggestedResumeEdits.map((edit, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3 text-xs text-zinc-300"
                    >
                      <span className="leading-relaxed flex-1">{edit}</span>
                      <button
                        onClick={() => handleCopyText(edit, idx)}
                        className="text-zinc-500 hover:text-white p-1 rounded transition-colors shrink-0 cursor-pointer"
                        title="Copy rewrite"
                      >
                        {copiedIndex === idx ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
              <Link
                href="/upload"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white hover:brightness-110 shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                <span>Analyze New Resume</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
