"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Award, CheckCircle2, BookOpen, MessageSquare, HelpCircle, AlertCircle, ArrowRight } from "lucide-react";
import { apiFetch, getToken } from "@/lib/api";
import { ProgressData } from "@/types";

export default function ProgressPage() {
  const router = useRouter();
  const [data, setData] = useState<ProgressData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    apiFetch<ProgressData>("/quiz/progress")
      .then((res) => setData(res))
      .catch((err: any) => {
        if (err.message?.toLowerCase().includes("token") || err.message?.toLowerCase().includes("expired")) {
          localStorage.removeItem("studymate_token");
          localStorage.removeItem("studymate_user");
          router.push("/login");
          return;
        }
        setError(err.message || "Unable to load analytics right now.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <Link href="/login" className="text-xs font-bold underline">
            Sign in again
          </Link>
        </div>
      </div>
    );
  }

  const stats = data?.stats ?? {
    materials_uploaded: 0,
    questions_asked: 0,
    quizzes_taken: 0,
    average_score: 0,
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics & Learning Progress</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time breakdown of your study activity and quiz accuracy.
          </p>
        </div>
        <Link
          href="/quiz"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition"
        >
          Take New Quiz <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: "Average Mastery", value: `${stats.average_score}%`, icon: Award, style: "text-emerald-600 bg-emerald-50" },
          { label: "Quizzes Completed", value: stats.quizzes_taken, icon: HelpCircle, style: "text-indigo-600 bg-indigo-50" },
          { label: "Materials Indexed", value: stats.materials_uploaded, icon: BookOpen, style: "text-violet-600 bg-violet-50" },
          { label: "AI Tutor Prompts", value: stats.questions_asked, icon: MessageSquare, style: "text-sky-600 bg-sky-50" },
        ].map(({ label, value, icon: Icon, style }) => (
          <div key={label} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${style}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-slate-900 mt-3">{value}</p>
          </div>
        ))}
      </div>

      {/* Quiz History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Completed Assessments</h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5">Assessment Topic</th>
              <th className="px-6 py-3.5">Score</th>
              <th className="px-6 py-3.5">Accuracy</th>
              <th className="px-6 py-3.5">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!data || data.quiz_history.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                  No quizzes completed yet. Take your first practice quiz to see analytics here.
                </td>
              </tr>
            ) : (
              data.quiz_history.map((q) => {
                const pct = Math.round((q.score / q.total_questions) * 100);
                return (
                  <tr key={q.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      {q.topic}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {q.score} / {q.total_questions}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          pct >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {pct}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(q.completed_at).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
