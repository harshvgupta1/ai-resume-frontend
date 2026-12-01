"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Briefcase,
  MapPin,
  Calendar,
  ChevronRight,
  TrendingUp,
  Award,
  Sparkles,
  Trash2,
  DollarSign,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Archive,
  Lock,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { JobApplication } from "@/types";
import { useAuth } from "@/context/AuthContext";

const COLUMNS: {
  id: JobApplication["status"];
  label: string;
  sublabel: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  borderAccent: string;
  dotColor: string;
}[] = [
  {
    id: "applied",
    label: "Applied",
    sublabel: "Resume submitted",
    accent: "from-blue-500/20 via-indigo-500/10 to-transparent",
    badgeBg: "bg-blue-500/10 border-blue-500/30",
    badgeText: "text-blue-400",
    borderAccent: "border-blue-500/30",
    dotColor: "bg-blue-400 shadow-blue-400/50",
  },
  {
    id: "interviewing",
    label: "Interviewing",
    sublabel: "Rounds in progress",
    accent: "from-amber-500/20 via-orange-500/10 to-transparent",
    badgeBg: "bg-amber-500/10 border-amber-500/30",
    badgeText: "text-amber-400",
    borderAccent: "border-amber-500/30",
    dotColor: "bg-amber-400 shadow-amber-400/50",
  },
  {
    id: "offered",
    label: "Offered",
    sublabel: "Job offer in hand",
    accent: "from-emerald-500/20 via-teal-500/10 to-transparent",
    badgeBg: "bg-emerald-500/10 border-emerald-500/30",
    badgeText: "text-emerald-400",
    borderAccent: "border-emerald-500/30",
    dotColor: "bg-emerald-400 shadow-emerald-400/50",
  },
  {
    id: "rejected",
    label: "Archived",
    sublabel: "Closed or passed",
    accent: "from-zinc-500/20 via-zinc-600/10 to-transparent",
    badgeBg: "bg-zinc-500/10 border-zinc-500/30",
    badgeText: "text-zinc-400",
    borderAccent: "border-zinc-500/30",
    dotColor: "bg-zinc-400 shadow-zinc-400/50",
  },
];

const DEFAULT_SAMPLE_JOBS: JobApplication[] = [
  {
    id: "job-1",
    company: "Stripe",
    role: "Senior Full Stack Engineer",
    location: "Remote / US",
    salary: "$165k - $190k",
    status: "interviewing",
    appliedDate: "3 days ago",
    matchScore: 92,
  },
  {
    id: "job-2",
    company: "Vercel",
    role: "Frontend Platform Engineer",
    location: "San Francisco, CA",
    salary: "$150k - $175k",
    status: "applied",
    appliedDate: "1 week ago",
    matchScore: 88,
  },
  {
    id: "job-3",
    company: "Linear",
    role: "Product Infrastructure Engineer",
    location: "Remote",
    salary: "$170k - $200k",
    status: "offered",
    appliedDate: "2 weeks ago",
    matchScore: 95,
  },
];

export default function TrackerPage() {
  const { user, loading: authLoading } = useAuth();
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [newCompany, setNewCompany] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newSalary, setNewSalary] = useState("");
  const [newScore, setNewScore] = useState<number | "">("");

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("job_applications");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setJobs(parsed);
          return;
        }
      }
      // If empty, preload high-converting default demo data
      setJobs(DEFAULT_SAMPLE_JOBS);
      localStorage.setItem("job_applications", JSON.stringify(DEFAULT_SAMPLE_JOBS));
    } catch (e) {
      setJobs(DEFAULT_SAMPLE_JOBS);
    }
  }, []);

  // Persist to localStorage whenever jobs change
  useEffect(() => {
    try {
      localStorage.setItem("job_applications", JSON.stringify(jobs));
    } catch (e) {}
  }, [jobs]);

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim()) return;

    const newJob: JobApplication = {
      id: `job-${Date.now()}`,
      company: newCompany.trim(),
      role: newRole.trim(),
      location: newLocation.trim() || undefined,
      salary: newSalary.trim() || undefined,
      status: "applied",
      appliedDate: "Just now",
      matchScore: typeof newScore === "number" ? newScore : Math.floor(Math.random() * 15) + 82,
    };

    setJobs((prev) => [newJob, ...prev]);
    setNewCompany("");
    setNewRole("");
    setNewLocation("");
    setNewSalary("");
    setNewScore("");
    setShowModal(false);
  };

  const advanceStatus = (id: string, currentStatus: JobApplication["status"]) => {
    const sequence: JobApplication["status"][] = ["applied", "interviewing", "offered"];
    const currentIndex = sequence.indexOf(currentStatus);
    if (currentIndex >= 0 && currentIndex < sequence.length - 1) {
      const nextStatus = sequence[currentIndex + 1];
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: nextStatus } : j)));
    }
  };

  const moveToArchived = (id: string) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: "rejected" } : j)));
  };

  const deleteJob = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  // Pipeline Metrics
  const totalJobs = jobs.length;
  const interviewingCount = jobs.filter((j) => j.status === "interviewing").length;
  const offersCount = jobs.filter((j) => j.status === "offered").length;
  const scoredJobs = jobs.filter((j) => typeof j.matchScore === "number");
  const avgScore =
    scoredJobs.length > 0
      ? Math.round(scoredJobs.reduce((acc, j) => acc + (j.matchScore || 0), 0) / scoredJobs.length)
      : 88;

  // Filtered jobs
  const filteredJobs = jobs.filter((j) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      j.company.toLowerCase().includes(q) ||
      j.role.toLowerCase().includes(q) ||
      (j.location && j.location.toLowerCase().includes(q))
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
            Sign In to Access Job Tracker
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed max-w-md mx-auto">
            Authentication is required to track job applications, match scores, and claim your{" "}
            <strong className="text-indigo-300">3 free AI scans/month</strong>.
          </p>
          <div className="pt-2 space-y-3">
            <Link
              href="/login?redirect=/tracker"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:brightness-110 transition-all"
            >
              <span>Sign In to Continue</span>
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
      <div className="absolute top-10 left-1/4 -z-10 h-80 w-80 rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute top-40 right-1/4 -z-10 h-72 w-72 rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-2.5 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>Interactive Application Pipeline</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Job Application <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">Tracker</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 max-w-xl">
            Track candidates across interview stages, monitor resume ATS match scores, and optimize hiring pipeline momentum.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Add Application</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Tracked</span>
            <div className="h-7 w-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Briefcase className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-white">{totalJobs}</div>
          <div className="mt-0.5 text-[11px] text-zinc-500">Pipeline active opportunities</div>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">In Interview</span>
            <div className="h-7 w-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Clock className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-amber-400">{interviewingCount}</div>
          <div className="mt-0.5 text-[11px] text-zinc-500">Active evaluation rounds</div>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Offers Won</span>
            <div className="h-7 w-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Award className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-400">{offersCount}</div>
          <div className="mt-0.5 text-[11px] text-zinc-500">Ready to negotiate or accept</div>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Avg ATS Score</span>
            <div className="h-7 w-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-white">{avgScore}%</div>
          <div className="mt-0.5 text-[11px] text-zinc-500">Match score precision</div>
        </div>
      </div>

      {/* Search / Filter Bar */}
      <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search company, role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
        <div className="text-xs text-zinc-500">
          Showing {filteredJobs.length} of {jobs.length} roles
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {COLUMNS.map((col) => {
          const colJobs = filteredJobs.filter((j) => j.status === col.id);
          return (
            <div
              key={col.id}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-4 backdrop-blur-xl relative overflow-hidden"
            >
              {/* Subtle top column glow line */}
              <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${col.accent}`} />

              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dotColor} shadow-[0_0_8px]`} />
                  <div>
                    <h3 className="font-bold text-sm text-white">{col.label}</h3>
                    <p className="text-[10px] text-zinc-500">{col.sublabel}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${col.badgeBg} ${col.badgeText}`}
                >
                  {colJobs.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="mt-3.5 space-y-3 flex-1 min-h-[220px]">
                {colJobs.map((job) => {
                  const score = job.matchScore || 85;
                  const isHighScore = score >= 85;
                  const isMidScore = score >= 70;

                  return (
                    <div
                      key={job.id}
                      className="group relative rounded-xl border border-white/10 bg-[#0d0e15]/80 p-4 shadow-sm hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-200"
                    >
                      {/* Top row: Role and Score Pill */}
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                          {job.role}
                        </h4>
                        {job.matchScore && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold shrink-0 border ${
                              isHighScore
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                                : isMidScore
                                ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                                : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                            }`}
                          >
                            {job.matchScore}% ATS
                          </span>
                        )}
                      </div>

                      {/* Company Name */}
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                        <Briefcase className="h-3 w-3 text-zinc-500 shrink-0" />
                        <span className="font-semibold text-white/90">{job.company}</span>
                      </div>

                      {/* Meta Tags: Location, Salary */}
                      {(job.location || job.salary) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                          {job.location && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-2 py-0.5 border border-white/5">
                              <MapPin className="h-2.5 w-2.5 text-zinc-500" />
                              <span>{job.location}</span>
                            </span>
                          )}
                          {job.salary && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/5 px-2 py-0.5 border border-emerald-500/20 text-emerald-400">
                              <DollarSign className="h-2.5 w-2.5 text-emerald-500" />
                              <span>{job.salary}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Card Footer: Date & Advance Action */}
                      <div className="mt-3.5 flex items-center justify-between border-t border-white/5 pt-2.5 text-[11px] text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-zinc-600" />
                          <span>{job.appliedDate}</span>
                        </span>

                        <div className="flex items-center gap-2">
                          {col.id !== "offered" && col.id !== "rejected" && (
                            <button
                              onClick={() => advanceStatus(job.id, job.status)}
                              className="inline-flex items-center gap-0.5 font-bold text-xs text-indigo-400 hover:text-indigo-300 hover:translate-x-0.5 transition-all cursor-pointer"
                              title="Advance to next pipeline stage"
                            >
                              <span>Advance</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {col.id !== "rejected" && (
                            <button
                              onClick={() => moveToArchived(job.id)}
                              className="text-zinc-600 hover:text-zinc-400 p-1 rounded transition-colors cursor-pointer"
                              title="Archive application"
                            >
                              <Archive className="h-3 w-3" />
                            </button>
                          )}

                          <button
                            onClick={(e) => deleteJob(job.id, e)}
                            className="text-zinc-600 hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                            title="Delete permanently"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {colJobs.length === 0 && (
                  <div className="h-44 rounded-xl border border-dashed border-white/10 flex flex-col items-center justify-center text-center p-4">
                    <div className="h-8 w-8 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center text-zinc-600 mb-2">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <p className="text-xs text-zinc-500 font-medium">No roles in {col.label}</p>
                    <p className="text-[10px] text-zinc-600 mt-0.5">Click + to add a role here</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Application Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d0f18] p-6 shadow-2xl relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient Modal Glow */}
            <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

            <div className="flex items-center gap-2 mb-1">
              <div className="h-6 w-6 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Plus className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-lg font-bold text-white">Track New Job Application</h3>
            </div>
            <p className="text-xs text-zinc-400 mb-5">
              Enter target role details to monitor interview progress and resume match compatibility.
            </p>

            <form onSubmit={handleAddJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Company Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Stripe, Google, Linear"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Job Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Full Stack Engineer"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Location (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Remote / New York, NY"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Target Compensation (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. $160,000 - $185,000"
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  ATS Match Score % (Optional, leave blank to auto-generate)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="e.g. 92"
                  value={newScore}
                  onChange={(e) => setNewScore(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:bg-white/[0.05] hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Save to Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
