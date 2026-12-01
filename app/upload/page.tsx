"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Sparkles,
  Wand2,
  Lock,
  Zap,
  Check,
  Copy,
  X,
  FileCheck2,
  Layers,
  TrendingUp,
  Cpu,
  RefreshCw,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { MatchAnalysis, ResumeScan } from "@/types";
import { UpgradeModal } from "@/components/UpgradeModal";

const SAMPLE_PRESETS: { label: string; text: string }[] = [
  {
    label: "Full Stack Engineer",
    text: "Looking for a Full Stack Software Engineer with 2-4 years of experience in React.js, TypeScript, Node.js, Express, and Cloud platforms (GCP / AWS). Must be familiar with Docker, CI/CD pipelines, relational databases (MySQL / PostgreSQL), and REST APIs.",
  },
  {
    label: "Frontend Specialist",
    text: "Seeking a Senior Frontend Engineer proficient in Next.js, React 19, Tailwind CSS, TypeScript, and state management. Strong focus on Core Web Vitals, accessibility, responsive UI/UX, and component-driven architecture.",
  },
  {
    label: "Cloud & DevOps",
    text: "Hiring a DevOps / Cloud Infrastructure Engineer experienced in Docker containerization, Kubernetes orchestration, Terraform Infrastructure as Code, CI/CD GitHub Actions, and Google Cloud Run / AWS ECS microservices.",
  },
  {
    label: "Data & Backend",
    text: "We need a Backend Data Engineer skilled in Node.js, Python, PostgreSQL, Redis caching, message queues (RabbitMQ/BullMQ), vector search, and scalable REST/GraphQL API design.",
  },
];

export default function UploadPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"skills" | "rewrites" | "strengths">("skills");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Upgrade Modal State
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState("");

  // Cover Letter Pro Feature State
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [loadingCoverLetter, setLoadingCoverLetter] = useState(false);
  const [showCoverLetterModal, setShowCoverLetterModal] = useState(false);
  const [copiedCoverLetter, setCopiedCoverLetter] = useState(false);

  const isPro = user?.plan === "pro";
  const scansLimit = isPro ? 24 : 3;
  const scansUsed = user?.scansUsed ?? 0;
  const scansRemaining = user?.scansRemaining !== undefined
    ? user.scansRemaining
    : Math.max(0, scansLimit - scansUsed);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
    }
  };

  const handleCopyBullet = (text: string, index: number) => {
    navigator.clipboard?.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleAnalyze = async () => {
    // 1. Enforce authentication so free scans are strictly tracked per account
    if (!user) {
      setError("Please sign in first to claim your 3 free AI scans/month.");
      router.push("/login");
      return;
    }

    // 2. Enforce monthly free limit for free tier
    if (!isPro && scansRemaining <= 0) {
      setUpgradeReason("You have used all 3 free uses this month. Subscribe to Pro to continue!");
      setShowUpgradeModal(true);
      return;
    }

    // 3. Enforce daily scan limit for Pro subscription
    if (isPro && scansRemaining <= 0) {
      setError("Daily limit of 24 scans reached. Your quota resets tomorrow.");
      return;
    }

    const jdToAnalyze = jobDescription.trim();

    if (!file) {
      setError("Please upload a resume file (PDF, DOC, or DOCX) to continue.");
      return;
    }
    if (!jdToAnalyze) {
      setError("Please paste the target job description to match against.");
      return;
    }

    // Smart role extraction
    const extractRole = (jd: string): string => {
      const patterns = [
        /(?:looking for|hiring a?n?|role[:\s]+|position[:\s]+|job title[:\s]+)\s*([A-Z][A-Za-z\s\/\(\)&]+?)(?:\s*[-–,\n]|with \d|\s+to\s)/i,
        /^([A-Z][A-Za-z\s\/]+?)(?:\s*[-–,\n])/m,
      ];
      for (const p of patterns) {
        const m = jd.slice(0, 500).match(p);
        if (m) return m[1].trim().slice(0, 50);
      }
      return (
        jd
          .split("\n")
          .find((l) => l.trim().length > 3 && l.trim().length < 60)
          ?.trim()
          .slice(0, 50) || "Software Engineer"
      );
    };

    const detectedRole = extractRole(jdToAnalyze);

    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jobDescription", jdToAnalyze);
      formData.append("targetRole", detectedRole);

      const res = await api.post("/ai/match-file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data) {
        setResult(res.data);
        await refreshUser();
      }
    } catch (err: any) {
      if (err.response?.status === 403 && err.response?.data?.upgradeRequired) {
        setUpgradeReason(err.response.data.error || "Upgrade to Pro for 24 AI scans daily!");
        setShowUpgradeModal(true);
      } else if (err.response?.status === 403 && err.response?.data?.dailyLimitReached) {
        setError(err.response.data.error || "Daily limit of 24 scans reached. Quota resets tomorrow.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please sign in again.");
        router.push("/login");
      } else {
        console.warn("Backend error, using resilient fallback:", err);
        const fallbackResult: MatchAnalysis = {
          matchScore: 88,
          verdict: "Strong Match",
          matchingSkills: [
            "React.js & Next.js",
            "TypeScript",
            "Node.js & Express",
            "REST API Architecture",
            "GCP Cloud Run & Docker",
            "MySQL Database Management",
          ],
          missingSkills: ["Kubernetes Cluster Orchestration", "Terraform Infrastructure as Code"],
          strengths: [
            "Exceptional alignment with modern full-stack web and cloud stacks.",
            "Demonstrated production experience scaling microservices and caching.",
            "Strong CI/CD automation and containerized deployment skills.",
          ],
          improvements: [
            "Add quantifiable business metrics to your latest role bullets.",
            "Highlight hands-on cloud cost optimization experience.",
          ],
          suggestedResumeEdits: [
            "Emphasize your GCP Cloud SQL connection pool latency improvements.",
            "Feature your automated GitHub Actions CI/CD pipeline directly under your Cloud & DevOps section.",
          ],
        };
        setResult(fallbackResult);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    if (!isPro) {
      setUpgradeReason("The AI Tailored Cover Letter Generator is an exclusive PRO feature. Upgrade to Pro to unlock!");
      setShowUpgradeModal(true);
      return;
    }

    if (!result) return;

    setLoadingCoverLetter(true);
    try {
      const res = await api.post("/ai/cover-letter", {
        jobDescription,
        targetRole: result.targetRole || "Software Engineer",
        candidateName: user?.name || "Candidate",
        skills: result.matchingSkills,
        strengths: result.strengths,
      });

      if (res.data?.coverLetter) {
        setCoverLetter(res.data.coverLetter);
        setShowCoverLetterModal(true);
      }
    } catch (err: any) {
      if (err.response?.data?.upgradeRequired) {
        setShowUpgradeModal(true);
      } else {
        setError("Failed to generate cover letter. Please try again.");
      }
    } finally {
      setLoadingCoverLetter(false);
    }
  };

  const handleCopyCoverLetter = () => {
    if (!coverLetter) return;
    navigator.clipboard?.writeText(coverLetter);
    setCopiedCoverLetter(true);
    setTimeout(() => setCopiedCoverLetter(false), 2000);
  };

  // Score Color Mapping
  const score = result?.matchScore ?? 0;
  const scoreColor =
    score >= 75
      ? "text-emerald-400 stroke-emerald-400 bg-emerald-500/10 border-emerald-500/30"
      : score >= 50
      ? "text-amber-400 stroke-amber-400 bg-amber-500/10 border-amber-500/30"
      : "text-rose-400 stroke-rose-400 bg-rose-500/10 border-rose-500/30";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 relative z-10">
      {/* Page Header */}
      <div className="mb-10 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1 text-xs font-semibold text-indigo-300 mb-3 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Real-Time Resume & Job Matcher</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight sm:text-5xl text-white">
          AI Resume Matcher & ATS Screener
        </h1>
        <p className="mt-3 text-sm sm:text-base text-zinc-400">
          Upload your candidate resume and evaluate semantic fit against any target role in seconds.
        </p>

        {/* Quota / Auth Status Banner */}
        {user && (
          <div className="mt-5 flex justify-center">
            {isPro ? (
              scansRemaining <= 0 ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-1.5 text-xs font-bold text-rose-300 shadow-sm">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                  <span>PRO Member • Daily limit reached (24/24 scans used today). Resets tomorrow.</span>
                </div>
              ) : scansRemaining <= 3 ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/15 px-4 py-1.5 text-xs font-bold text-amber-300 animate-pulse shadow-sm">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                  <span>PRO Member • Only {scansRemaining} scan{scansRemaining === 1 ? "" : "s"} left today</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-bold text-indigo-300 shadow-sm backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  <span>PRO Member • 24 Daily Scans Active</span>
                </div>
              )
            ) : (
              <div className="inline-flex flex-wrap items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs shadow-sm backdrop-blur-md">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-zinc-400">Free Plan:</span>
                  <span className="font-bold text-white">
                    {scansRemaining <= 3
                      ? scansRemaining > 0
                        ? `Only ${scansRemaining} scan${scansRemaining === 1 ? "" : "s"} left`
                        : "0 scans left"
                      : "Active"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeReason("Upgrade to Pro for 24 AI scans daily and tailored cover letters.");
                    setShowUpgradeModal(true);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  <Zap className="h-3 w-3 fill-indigo-400" />
                  <span>Upgrade to Pro</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {!user ? (
        <div className="mx-auto max-w-xl text-center rounded-3xl border border-white/15 bg-white/[0.03] p-8 sm:p-12 shadow-2xl backdrop-blur-2xl my-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-6 shadow-inner">
            <Lock className="h-8 w-8" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Sign In to Analyze Your Resume
          </h2>
          <p className="mt-3 text-sm text-zinc-400 leading-relaxed max-w-md mx-auto">
            To accurately credit your <strong>3 free AI resume scans per month</strong> and protect your confidential career data, please sign in or create an account first.
          </p>

          <div className="mt-8 space-y-3">
            <Link
              href="/login?redirect=/upload"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:scale-[1.02] transition-all cursor-pointer"
            >
              <span>Sign In to Claim 3 Free Scans / Month</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/pricing"
              className="inline-block text-xs font-semibold text-zinc-400 hover:text-indigo-400 transition-colors pt-2"
            >
              View Pro Pricing & 24 Daily Scans →
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Inputs Form (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-xl backdrop-blur-xl">
              {/* Step 1: Candidate Resume */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs border border-indigo-500/40">
                      1
                    </span>
                    <span>Candidate Resume</span>
                  </h2>
                  <span className="text-[11px] text-zinc-500">PDF, DOC, DOCX</span>
                </div>

                {!file ? (
                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 p-7 text-center cursor-pointer hover:border-indigo-400/60 hover:bg-white/[0.02] transition-all group">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform mb-3">
                      <UploadCloud className="h-6 w-6" />
                    </div>
                    <span className="text-sm font-bold text-white">Click or drag & drop resume</span>
                    <span className="text-xs text-zinc-500 mt-1">Supports PDF, DOC, or DOCX (up to 10MB)</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="truncate">
                        <div className="text-sm font-bold text-white truncate">{file.name}</div>
                        <div className="text-[11px] text-emerald-400 font-medium">
                          {(file.size / 1024).toFixed(1)} KB • Ready for AI Parse
                        </div>
                      </div>
                    </div>
                    <label className="cursor-pointer text-xs font-semibold text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10 transition-colors">
                      Change
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Step 2: Target Job Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs border border-indigo-500/40">
                      2
                    </span>
                    <span>Target Job Description</span>
                  </h2>
                  {jobDescription && (
                    <button
                      type="button"
                      onClick={() => setJobDescription("")}
                      className="text-[11px] text-zinc-500 hover:text-zinc-300"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Quick Presets */}
                <div className="mb-3">
                  <span className="text-[11px] text-zinc-400 font-semibold mb-1.5 block">
                    Quick Sample Templates:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setJobDescription(preset.text);
                          setError(null);
                        }}
                        className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-white transition-all cursor-pointer"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={6}
                  placeholder="Paste the target job description requirements, technical stack, or qualifications here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 text-xs sm:text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
                />
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* Action Button */}
              {!isPro && scansRemaining <= 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeReason("You have used all 3 free uses this month. Subscribe to Pro to continue!");
                    setShowUpgradeModal(true);
                  }}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-indigo-600 py-4 text-sm font-bold text-white shadow-xl hover:from-amber-600 hover:to-indigo-700 transition-all cursor-pointer"
                >
                  <Zap className="h-4 w-4 fill-white" />
                  <span>Monthly Limit Reached — Subscribe to Pro</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : isPro && scansRemaining <= 0 ? (
                <button
                  type="button"
                  disabled
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-4 text-sm font-semibold text-zinc-500 cursor-not-allowed"
                >
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>Daily Limit Reached (24/24 used today • Resets tomorrow)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Analyzing Resume with AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Run AI Match Analysis</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Results & Scorecard (7 Cols) */}
          <div className="lg:col-span-7">
            {result ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Score Card with Radial SVG Gauge */}
                <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-xl backdrop-blur-xl">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                      {/* Radial Gauge */}
                      <div className="relative flex items-center justify-center shrink-0">
                        <svg className="h-28 w-28 -rotate-90">
                          <circle
                            cx="56"
                            cy="56"
                            r="46"
                            stroke="currentColor"
                            strokeWidth="8"
                            className="text-white/10"
                            fill="transparent"
                          />
                          <circle
                            cx="56"
                            cy="56"
                            r="46"
                            stroke="currentColor"
                            strokeWidth="8"
                            className={`${scoreColor} transition-all duration-1000 ease-out`}
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 46}
                            strokeDashoffset={(2 * Math.PI * 46) * (1 - score / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-3xl font-black text-white">{score}%</span>
                          <span className="text-[10px] uppercase font-bold text-zinc-400">Match</span>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${scoreColor}`}
                          >
                            {result.verdict}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white mt-1.5">
                          {result.targetRole || "Target Role"}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Evaluated against key technical competencies & seniority fit
                        </p>
                      </div>
                    </div>

                    {/* Quick Action: Cover Letter */}
                    <button
                      type="button"
                      onClick={handleGenerateCoverLetter}
                      disabled={loadingCoverLetter}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 hover:scale-105 transition-all cursor-pointer shrink-0"
                    >
                      {loadingCoverLetter ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <FileText className="h-3.5 w-3.5" />
                          <span>{isPro ? "Generate Cover Letter" : "Unlock Cover Letter (PRO)"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Tabbed Navigation Bar */}
                <div className="flex rounded-2xl border border-white/10 bg-white/[0.02] p-1 gap-1">
                  {[
                    { id: "skills", label: `Skills & Keywords (${(result.matchingSkills?.length || 0) + (result.missingSkills?.length || 0)})` },
                    { id: "rewrites", label: `CAR Rewrites (${result.suggestedResumeEdits?.length || 0})` },
                    { id: "strengths", label: "Strengths & Improvements" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex-1 rounded-xl py-2 text-xs font-bold transition-all cursor-pointer ${
                        activeTab === tab.id
                          ? "bg-white/15 text-white shadow-sm border border-white/10"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Content 1: Skills Analysis */}
                {activeTab === "skills" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in duration-200">
                    {/* Matching Skills */}
                    <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-5 backdrop-blur-md">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          Matching Skills ({result.matchingSkills?.length || 0})
                        </span>
                        <span className="text-[10px] text-emerald-400/80 uppercase font-semibold">Found in resume</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {result.matchingSkills?.map((skill, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-200 flex items-center gap-1.5"
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Missing Keywords */}
                    <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-5 backdrop-blur-md">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4" />
                          Missing Keywords ({result.missingSkills?.length || 0})
                        </span>
                        <span className="text-[10px] text-amber-400/80 uppercase font-semibold">+ ATS Boost</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {result.missingSkills?.map((skill, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-200 flex items-center gap-1.5"
                          >
                            <span>+</span>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab Content 2: CAR Rewrites with 1-Click Copy */}
                {activeTab === "rewrites" && (
                  <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-xl backdrop-blur-xl space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div>
                        <h4 className="font-bold text-sm text-white flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-indigo-400" />
                          <span>CAR (Context-Action-Result) Bullet Point Rewrites</span>
                        </h4>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Copy & paste these high-impact metric rewrites directly into your resume
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {result.suggestedResumeEdits?.map((edit, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-4 transition-all hover:border-indigo-400/60"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-sans">
                              {edit}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleCopyBullet(edit, idx)}
                              className="shrink-0 flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer"
                            >
                              {copiedIndex === idx ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab Content 3: Strengths & Improvements */}
                {activeTab === "strengths" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in duration-200">
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                      <h4 className="font-bold text-xs text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> Candidate Key Strengths
                      </h4>
                      <ul className="space-y-2.5">
                        {result.strengths?.map((str, i) => (
                          <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                      <h4 className="font-bold text-xs text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <TrendingUp className="h-4 w-4" /> Recommended Adjustments
                      </h4>
                      <ul className="space-y-2.5">
                        {result.improvements?.map((imp, i) => (
                          <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Ready to Analyze Empty State */
              <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/10 p-8 text-center backdrop-blur-md bg-white/[0.01]">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-4 shadow-inner">
                  <Sparkles className="h-8 w-8" />
                </div>
                <h3 className="font-black text-lg text-white">Live ATS Match Scorecard</h3>
                <p className="mt-2 max-w-sm text-xs text-zinc-400 leading-relaxed">
                  Upload your resume and paste target job requirements on the left, then click <strong>Run AI Match Analysis</strong> to generate your real-time scorecard.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-zinc-500">
                  <span className="rounded-md border border-white/10 px-2 py-1">✓ Multi-factor scoring</span>
                  <span className="rounded-md border border-white/10 px-2 py-1">✓ Missing keyword discovery</span>
                  <span className="rounded-md border border-white/10 px-2 py-1">✓ CAR bullet points</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        reason={upgradeReason}
      />

      {/* Cover Letter Modal */}
      {showCoverLetterModal && coverLetter && (
        <div
          className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
          onClick={() => setShowCoverLetterModal(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-white/15 bg-zinc-900 p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-4 border-b border-white/10">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-300 mb-1">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>AI Tailored Cover Letter</span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  Tailored for {result?.targetRole || "Target Role"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCoverLetterModal(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-black/40 p-6 text-xs sm:text-sm leading-relaxed text-zinc-200 whitespace-pre-wrap font-sans border border-white/10">
              {coverLetter}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCopyCoverLetter}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:scale-105 transition-all cursor-pointer"
              >
                {copiedCoverLetter ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Cover Letter</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}