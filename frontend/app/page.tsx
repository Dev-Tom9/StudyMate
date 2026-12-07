import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Sparkles,
  BrainCircuit,
  BarChart3,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Logo from "@/components/Logo";

interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
  badge: string;
}

const FEATURES: FeatureItem[] = [
  {
    icon: BookOpen,
    title: "Smart Study Vault",
    description: "Upload PDFs and lecture slides with instant text extraction organized by course.",
    badge: "PDF & TXT",
  },
  {
    icon: BrainCircuit,
    title: "Context-Aware AI Tutor",
    description: "Stream step-by-step explanations grounded directly in your uploaded course materials.",
    badge: "Real-Time SSE",
  },
  {
    icon: CheckCircle2,
    title: "Adaptive Quiz Studio",
    description: "Generate multiple-choice practice assessments from any topic or note in seconds.",
    badge: "Auto-Graded",
  },
  {
    icon: BarChart3,
    title: "Mastery Analytics",
    description: "Track quiz scores, study streaks, and topic accuracy across your semester.",
    badge: "Live Sync",
  },
];

const HERO_BG_URL = "/students-bg.png";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen text-white overflow-x-hidden selection:bg-indigo-500 selection:text-white">
      {/* Direct High-Res Background Image */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url("${HERO_BG_URL}")` }}
      />

      {/* Editorial Dark Gradient Scrim */}
      <div className="fixed inset-0 z-0 bg-gradient-to-r from-slate-950/90 via-slate-950/80 to-slate-950/60" />

      {/* Main Content Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="border-b border-white/10 bg-slate-950/35 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <Logo href="/" variant="light" size="lg" />

            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
              <a href="#features" className="hover:text-white transition">
                Capabilities
              </a>
              <Link href="/login" className="hover:text-white transition">
                AI Tutor
              </Link>
              <Link href="/login" className="hover:text-white transition">
                Quiz Studio
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-semibold text-slate-200 hover:text-white px-4 py-2 rounded-xl transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 max-w-7xl mx-auto px-6 pt-14 pb-20 w-full">
          <div className="max-w-2xl space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-indigo-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              Next-Gen Academic Workspace
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Study smarter with an{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-violet-200 to-cyan-200 bg-clip-text text-transparent">
                AI tutor built on your notes
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
              Upload lecture PDFs, stream instant step-by-step explanations, generate practice quizzes, and monitor your mastery in real time.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white px-7 py-4 rounded-2xl font-semibold text-sm shadow-xl shadow-indigo-600/30 transition"
              >
                Create Student Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-md text-white border border-white/25 px-7 py-4 rounded-2xl font-semibold text-sm transition"
              >
                Open Dashboard
              </Link>
            </div>
          </div>

          {/* Bento Feature Cards */}
          <section id="features" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-24">
            {FEATURES.map(({ icon: Icon, title, description, badge }) => (
              <div
                key={title}
                className="group rounded-2xl bg-slate-950/55 backdrop-blur-xl border border-white/15 p-6 hover:bg-slate-900/75 hover:border-indigo-400/40 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-slate-300">
                    {badge}
                  </span>
                </div>
                <h2 className="font-bold text-white text-base">{title}</h2>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{description}</p>
              </div>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}
