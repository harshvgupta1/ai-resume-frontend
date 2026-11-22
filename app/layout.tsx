import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Providers } from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ResumeAI | AI Resume Screener & Job Match Tracker",
  description: "Screen resumes against job descriptions, get AI-powered ATS scores, and track your job applications with a modern full stack Next.js and Node.js architecture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col bg-[#090a0f] text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white relative">
        {/* Subtle ambient lighting & grid mesh */}
        <div className="fixed inset-0 pointer-events-none z-0 bg-mesh-grid opacity-60" />
        <div className="fixed -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] radial-glow pointer-events-none z-0" />

        <Providers>
          <Navbar />
          <main className="flex-1 relative z-10">{children}</main>
          <footer className="relative z-10 border-t border-zinc-800/80 bg-[#090a0f]/80 backdrop-blur-md py-8">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>AI Scoring Engine Operational • 24 Daily Quota Engine Active</span>
              </div>
              <div className="flex items-center gap-6">
                <a href="/upload" className="hover:text-zinc-300 transition-colors">Analyze Resume</a>
                <a href="/tracker" className="hover:text-zinc-300 transition-colors">Job Tracker</a>
                <a href="/pricing" className="hover:text-zinc-300 transition-colors">Pricing</a>
              </div>
              <div>
                © {new Date().getFullYear()} ResumeAI. Next-Gen ATS Intelligence.
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
