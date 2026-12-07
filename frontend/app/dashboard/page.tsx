"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  MessageSquare,
  HelpCircle,
  Award,
  Plus,
  Sparkles,
  FileText,
  ArrowUpRight,
  Clock,
  TrendingUp,
  Zap,
} from "lucide-react";
import { apiFetch, getToken } from "@/lib/api";
import { Material, ProgressData, User } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    const saved = localStorage.getItem("studymate_user");
    if (saved) setUser(JSON.parse(saved));

    Promise.all([
      apiFetch<ProgressData>("/quiz/progress"),
      apiFetch<Material[]>("/materials/"),
    ])
      .then(([progData, matData]) => {
        setProgress(progData);
        setMaterials(matData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [router]);

  const avgScore = progress?.stats.average_score ?? 0;

  const metrics = [
    {
      label: "Study Documents",
      value: progress?.stats.materials_uploaded ?? 0,
      sub: "Indexed in vault",
      icon: BookOpen,
      gradient: "from-indigo-500 to-blue-600",
      lightBg: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "AI Tutor Prompts",
      value: progress?.stats.questions_asked ?? 0,
      sub: "Live explanations",
      icon: MessageSquare,
      gradient: "from-violet-500 to-purple-600",
      lightBg: "bg-violet-50 text-violet-600",
    },
    {
      label: "Quizzes Completed",
      value: progress?.stats.quizzes_taken ?? 0,
      sub: "Auto-graded tests",
      icon: HelpCircle,
      gradient: "from-sky-500 to-cyan-600",
      lightBg: "bg-sky-50 text-sky-600",
    },
    {
      label: "Mastery Average",
      value: `${avgScore}%`,
      sub: "Overall accuracy",
      icon: Award,
      gradient: "from-emerald-500 to-teal-600",
      lightBg: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Hero Workspace Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-8 md:p-10 text-white shadow-xl border border-indigo-500/20">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-20 w-64 h-64 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-indigo-200 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Real-Time Academic Command Center
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Welcome back, {user?.full_name || "Student"}
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Your documents, AI tutor sessions, and quiz benchmarks are synced live. Pick up right where you left off or launch a new study session.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/materials"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold backdrop-blur-md transition"
            >
              <Plus className="w-4 h-4" />
              Upload Notes
            </Link>
            <Link
              href="/chatbot"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 transition"
            >
              <Sparkles className="w-4 h-4" />
              Launch AI Tutor
            </Link>
          </div>
        </div>

        {/* Live Mastery Progress Strip */}
        <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs text-indigo-200">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Current Knowledge Mastery Target: <strong className="text-white">{avgScore}% / 100%</strong></span>
          </div>
          <div className="w-full sm:w-64 h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(avgScore, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {metrics.map(({ label, value, sub, icon: Icon, lightBg }) => (
          <div
            key={label}
            className="group bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {label}
              </span>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${lightBg}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-slate-900">
                {loading ? "—" : value}
              </p>
              <p className="text-xs text-slate-500 mt-1">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Launch Action Strip */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            href: "/materials",
            title: "Add Course PDF",
            desc: "Extract searchable text from lecture slides",
            icon: BookOpen,
            accent: "text-indigo-600 bg-indigo-50",
          },
          {
            href: "/chatbot",
            title: "Ask Document Q&A",
            desc: "Stream real-time explanations from your notes",
            icon: Zap,
            accent: "text-violet-600 bg-violet-50",
          },
          {
            href: "/quiz",
            title: "Start Practice Test",
            desc: "Generate a 5-question AI assessment now",
            icon: HelpCircle,
            accent: "text-emerald-600 bg-emerald-50",
          },
        ].map(({ href, title, desc, icon: Icon, accent }) => (
          <Link
            key={href}
            href={href}
            className="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-indigo-300 hover:shadow-md transition flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition">
                  {title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition shrink-0" />
          </Link>
        ))}
      </div>

      {/* Main Data Feed Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Quiz Performance */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Assessment Benchmarks</h2>
              <p className="text-xs text-slate-500">Live score history from completed AI quizzes</p>
            </div>
            <Link
              href="/progress"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Full Report <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 divide-y divide-slate-100">
            {!progress || progress.quiz_history.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-700">No assessments recorded yet</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Head to Quiz Studio to generate your first AI quiz and see your mastery score update here in real time.
                </p>
              </div>
            ) : (
              progress.quiz_history.slice(0, 5).map((q) => {
                const pct = q.total_questions
                  ? Math.round((q.score / q.total_questions) * 100)
                  : 0;
                return (
                  <div key={q.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50/80 transition">
                    <div className="min-w-0 pr-4">
                      <p className="text-sm font-semibold text-slate-800 truncate">{q.topic}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {new Date(q.completed_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="hidden sm:block w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${pct >= 70 ? "bg-emerald-500" : "bg-amber-500"}`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">
                        {q.score}/{q.total_questions}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${pct >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                      >
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Uploaded Materials Vault Feed */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h2 className="text-base font-bold text-slate-900">Study Vault</h2>
              <p className="text-xs text-slate-500">Latest course files</p>
            </div>
            <Link href="/materials" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Manage
            </Link>
          </div>
          <div className="flex-1 divide-y divide-slate-100">
            {materials.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <FileText className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">Vault is empty</p>
                <p className="text-xs text-slate-400">
                  Upload PDFs or lecture notes to unlock context-aware AI tutoring.
                </p>
              </div>
            ) : (
              materials.slice(0, 5).map((m) => (
                <div key={m.id} className="px-6 py-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{m.title}</p>
                    <p className="text-xs text-slate-400 mt-1 truncate">{m.subject}</p>
                  </div>
                  <Link href="/chatbot" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 shrink-0">
                    Ask AI
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}