"use client";

import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Zap,
  FileText,
  Briefcase,
  Layers,
  ShieldCheck,
  TrendingUp,
  Cpu,
  BarChart3,
  Check,
  Copy,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [copied, setCopied] = useState(false);

  const handleCopySample = () => {
    navigator.clipboard?.writeText(
      "Engineered MySQL connection pooling & Redis indexing, slashing query latency by 42% across 1M+ daily transactions."
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative overflow-hidden pb-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Pulsing Pill Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 mb-8 backdrop-blur-md shadow-lg shadow-indigo-500/10 hover:border-indigo-500/50 transition-colors">
          <span className="flex h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
          <span>Next-Gen AI Resume Screener & ATS Matcher</span>
        </div>

        {/* Hero Title */}
        <h1 className="mx-auto max-w-5xl text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl text-white leading-tight">
          Turn Your Resume Into An{" "}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
            ATS-Beating Interview
          </span>{" "}
          Magnet
        </h1>

        {/* Hero Subtitle */}
        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed">
          Upload any candidate resume PDF and paste a job description. Our advanced AI engine parses skills, scores ATS match compatibility, reveals missing keywords, and writes high-impact bullet points.
        </p>

        {/* Hero Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/upload"
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-7 py-4 text-base font-bold text-white shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Sparkles className="h-5 w-5" />
            <span>Analyze Resume Free</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/tracker"
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-7 py-4 text-base font-bold text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-all backdrop-blur-md"
          >
            <Briefcase className="h-5 w-5 text-indigo-400" />
            <span>Open Job Tracker</span>
          </Link>
        </div>

        {/* Live Interactive Hero Product Mockup / ATS Showcase Card */}
        <div className="mx-auto mt-14 max-w-4xl text-left">
          <div className="relative rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-5 sm:p-7 shadow-2xl backdrop-blur-2xl">
            {/* Top Mockup Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">Full Stack Software Engineer</span>
                    <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400 uppercase">
                      Strong Match
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">Target Role • Evaluated in 1.4 seconds with AI</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-zinc-300">
                  resume.pdf (124 KB)
                </span>
                <Link
                  href="/upload"
                  className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
                >
                  Try With Your Resume
                </Link>
              </div>
            </div>

            {/* Mockup Content Grid */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Radial Score Gauge */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
                <div className="relative flex items-center justify-center">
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
                      className="text-emerald-400 transition-all duration-1000 ease-out"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 46}
                      strokeDashoffset={(2 * Math.PI * 46) * (1 - 0.88)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-black text-white">88%</span>
                    <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">ATS Score</span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-zinc-400">Exceeds 80% interview callback threshold</p>
              </div>

              {/* Matching Skills & Missing Keywords */}
              <div className="md:col-span-2 space-y-4">
                {/* Matching */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Matching Skills (6 Found)
                    </span>
                    <span className="text-zinc-500 text-[11px]">Ranked by Job Weight</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["React.js", "TypeScript", "Node.js", "MySQL", "Docker", "REST APIs"].map((s) => (
                      <span
                        key={s}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300"
                      >
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-amber-400 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" /> Missing Keywords (2 Recommended)
                    </span>
                    <span className="text-zinc-500 text-[11px]">+8% potential boost</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["Kubernetes", "Microservices Architecture"].map((s) => (
                      <span
                        key={s}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300"
                      >
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* AI CAR Bullet Rewrite Interactive Box */}
            <div className="mt-6 rounded-2xl border border-indigo-500/30 bg-indigo-950/30 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> AI CAR (Context-Action-Result) Bullet Point Fix
                </span>
                <button
                  type="button"
                  onClick={handleCopySample}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-300 hover:text-white transition-colors"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copied ? "Copied!" : "Copy Rewrite"}</span>
                </button>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                <strong className="text-white">Rewritten Bullet: </strong>
                "Engineered MySQL connection pooling & Redis indexing, slashing query latency by 42% across 1M+ daily transactions."
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mx-auto mt-20 max-w-5xl grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {[
            { metric: "< 2.4s", label: "Instant Analysis Speed", desc: "Powered by AI Inference" },
            { metric: "98.4%", label: "ATS Keyword Precision", desc: "True semantic parsing" },
            { metric: "24/Day", label: "Pro Daily Scans", desc: "Generous daily quota" },
            { metric: "10,000+", label: "Resumes Evaluated", desc: "Candidates hired worldwide" },
          ].map((item, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center backdrop-blur-md hover:border-indigo-500/30 transition-colors"
            >
              <div className="text-3xl font-black text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text">
                {item.metric}
              </div>
              <div className="mt-1 text-xs font-bold text-white">{item.label}</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 relative z-10 border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300 mb-4">
            <Cpu className="h-3.5 w-3.5" />
            <span>Step-by-Step Workflow</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            How ResumeAI Maximizes Your Interview Rate
          </h2>
          <p className="mt-4 text-sm sm:text-base text-zinc-400">
            Most applicants get rejected because automated ATS parsers cannot locate their core skills. Here is how we bridge that gap.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Upload Your Resume",
              desc: "Drop your existing PDF, DOC, or DOCX resume. Our backend extracts raw text, candidate identity, skills, and work history cleanly.",
              icon: FileText,
            },
            {
              step: "02",
              title: "Target Any Job Description",
              desc: "Paste the requirements for your dream job. The AI model compares tech stack requirements, seniority levels, and domain keywords.",
              icon: Layers,
            },
            {
              step: "03",
              title: "Unlock Score & Tailored Letter",
              desc: "Receive an ATS match score, specific missing skills to add, high-impact CAR bullet rewrites, and a customized 300-word cover letter.",
              icon: TrendingUp,
            },
          ].map((card, i) => (
            <div
              key={i}
              className="relative rounded-3xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur-md hover:border-indigo-500/40 transition-all group"
            >
              <div className="text-4xl font-black text-white/10 group-hover:text-indigo-500/30 transition-colors">
                {card.step}
              </div>
              <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <card.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-white">{card.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 relative z-10 border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-semibold text-purple-300 mb-4">
            <Zap className="h-3.5 w-3.5" />
            <span>Comprehensive Toolset</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Engineered for Job Hunters & Engineers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: "Multi-Factor ATS Compatibility",
              desc: "Calculates an objective score by analyzing technical stack matching, soft skills, and keyword frequencies.",
              icon: BarChart3,
            },
            {
              title: "Action-Oriented CAR Bullet Rewrites",
              desc: "Transforms passive duties into high-impact Context-Action-Result achievement bullets that stand out.",
              icon: Sparkles,
            },
            {
              title: "AI Tailored Cover Letter Generator",
              desc: "One-click generation of tailored, professional 300-word cover letters targeted specifically to the company and role.",
              icon: FileText,
            },
            {
              title: "Job Application Kanban Pipeline",
              desc: "Track every job application through Wishlist, Applied, Interviewing, and Offered stages with built-in score tracking.",
              icon: Briefcase,
            },
            {
              title: "24 Scans Daily Pro Allowance",
              desc: "Generous daily scan allowance on Pro so active applicants can test against multiple job variations daily.",
              icon: Zap,
            },
            {
              title: "Multi-Device Vault & History",
              desc: "All resume analyses and match reports securely saved and synchronized across your laptop, phone, and tablet.",
              icon: ShieldCheck,
            },
          ].map((feat, i) => (
            <div
              key={i}
              className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-md hover:border-indigo-500/40 hover:bg-white/[0.05] transition-all"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600/20 to-indigo-600/20 text-indigo-400 border border-indigo-500/30 mb-5">
                <feat.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-white">{feat.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 relative z-10">
        <div className="rounded-3xl border border-indigo-500/40 bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-purple-600/20 p-8 sm:p-14 text-center backdrop-blur-2xl relative overflow-hidden shadow-2xl">
          <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Ready to Stand Out to Top Tech Recruiters?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-300 max-w-xl mx-auto">
            Scan your resume against any job description in seconds and claim 3 free analyses today.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/upload"
              className="flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-zinc-900 shadow-xl hover:bg-zinc-100 transition-all hover:scale-105"
            >
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <span>Start Free Resume Scan</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}