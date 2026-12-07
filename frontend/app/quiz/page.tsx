"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, CheckCircle2, XCircle, Loader2, Award, RotateCcw } from "lucide-react";
import { apiFetch, getToken } from "@/lib/api";
import { Material, QuizQuestion } from "@/types";

export default function QuizPage() {
  const router = useRouter();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [topic, setTopic] = useState("");
  const [materialId, setMaterialId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    apiFetch<Material[]>("/materials/").then(setMaterials).catch(console.error);
  }, [router]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    try {
      const res = await apiFetch<{ topic: string; questions: QuizQuestion[] }>("/quiz/generate", {
        method: "POST",
        body: JSON.stringify({ topic, material_id: materialId }),
      });
      setTopic(res.topic);
      setQuestions(res.questions);
    } finally {
      setLoading(false);
    }
  };

  const score = questions.reduce((acc, q, i) => (answers[i] === q.correct_index ? acc + 1 : acc), 0);
  const answeredCount = Object.keys(answers).length;

  const handleSubmit = async () => {
    setSubmitted(true);
    await apiFetch("/quiz/submit", {
      method: "POST",
      body: JSON.stringify({ topic, score, total_questions: questions.length }),
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      <div className="pb-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Adaptive Quiz Studio</h1>
          <p className="text-sm text-slate-500 mt-1">
            Generate AI-crafted practice assessments from any topic or uploaded study document.
          </p>
        </div>
        {questions.length > 0 && !submitted && (
          <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full">
            Answered {answeredCount} / {questions.length}
          </span>
        )}
      </div>

      {/* Generator Bar */}
      <form onSubmit={handleGenerate} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Custom Topic</label>
            <input
              type="text"
              placeholder="e.g. Thermodynamics, Data Structures..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Or Select Study Material</label>
            <select
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 bg-white focus:outline-none focus:border-indigo-500"
              value={materialId ?? ""}
              onChange={(e) => setMaterialId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Use custom topic above</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          disabled={loading}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-xs disabled:opacity-50 transition cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? "Crafting Questions..." : "Generate 5-Question Quiz"}
        </button>
      </form>

      {/* Questions List */}
      {questions.length > 0 && (
        <div className="space-y-5">
          {questions.map((q, qIdx) => (
            <div key={qIdx} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <p className="font-bold text-slate-900 text-base leading-snug">{q.question}</p>
              </div>

              <div className="space-y-2.5 pl-10">
                {q.options.map((opt, oIdx) => {
                  const selected = answers[qIdx] === oIdx;
                  const isCorrect = submitted && oIdx === q.correct_index;
                  const isWrong = submitted && selected && oIdx !== q.correct_index;
                  const letters = ["A", "B", "C", "D"];

                  return (
                    <label
                      key={oIdx}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm cursor-pointer transition ${
                        isCorrect
                          ? "border-emerald-500 bg-emerald-50/70 text-emerald-950 font-semibold"
                          : isWrong
                          ? "border-rose-400 bg-rose-50/70 text-rose-950"
                          : selected
                          ? "border-indigo-500 bg-indigo-50/60 text-indigo-950 font-medium"
                          : "border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${qIdx}`}
                        disabled={submitted}
                        checked={selected}
                        onChange={() => setAnswers({ ...answers, [qIdx]: oIdx })}
                        className="hidden"
                      />
                      <span
                        className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                          selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {letters[oIdx] || oIdx + 1}
                      </span>
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`ml-10 flex items-start gap-2.5 text-xs p-3.5 rounded-xl ${
                    answers[qIdx] === q.correct_index
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {answers[qIdx] === q.correct_index ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  )}
                  <div>
                    <span className="font-bold">
                      {answers[qIdx] === q.correct_index
                        ? "Correct! "
                        : `Correct answer: ${q.options[q.correct_index]}. `}
                    </span>
                    {q.explanation}
                  </div>
                </div>
              )}
            </div>
          ))}

          {!submitted ? (
            <div className="flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={answeredCount < questions.length}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-7 py-3 rounded-xl font-semibold text-sm shadow-sm transition cursor-pointer"
              >
                Submit & Grade Assessment
              </button>
            </div>
          ) : (
            <div className="p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-base">Assessment Graded & Synced to Analytics</p>
                  <p className="text-xs text-slate-300">
                    Final Score: {score} out of {questions.length} ({Math.round((score / questions.length) * 100)}%)
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setQuestions([]);
                  setSubmitted(false);
                  setAnswers({});
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                New Quiz
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
