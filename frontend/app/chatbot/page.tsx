"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Bot, User, BookOpen, Sparkles } from "lucide-react";
import { apiFetch, getToken, streamChat } from "@/lib/api";
import { ChatMessage, Material } from "@/types";

const STARTER_PROMPTS = [
  "Summarize the key concepts from my uploaded notes",
  "Explain Big-O notation with simple real-world examples",
  "Create a 5-point revision checklist for my exam",
  "Break down Newton's laws of motion step by step",
];

export default function ChatbotPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    apiFetch<ChatMessage[]>("/chat/history").then(setMessages).catch(console.error);
    apiFetch<Material[]>("/materials/").then(setMaterials).catch(console.error);
  }, [router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

   const sendPrompt = async (textToSend: string) => {
    if (!textToSend.trim() || streaming) return;
    setInput("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: textToSend },
      { role: "assistant", content: "" },
    ]);
    setStreaming(true);

    let accumulated = "";
    try {
      await streamChat(textToSend, selectedMaterial, (chunk) => {
        accumulated += chunk;
        const cleanText = accumulated.replace(/\*\*/g, "").replace(/^#+\s*/gm, "");
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: cleanText,
          };
          return updated;
        });
      });
    } finally {
      setStreaming(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-6 flex flex-col h-[calc(100vh-56px)] lg:h-screen">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">StudyMate AI Tutor</h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="text-xs text-slate-500">Adapts automatically to your Settings tone & uploaded notes</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
          <select
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
            value={selectedMaterial ?? ""}
            onChange={(e) => setSelectedMaterial(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">General Academic Mode</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                Context: {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat Stream */}
      <div className="flex-1 overflow-y-auto py-6 space-y-5">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-6">
            <div className="space-y-2 max-w-md">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <Bot className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">What are we studying today?</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ask any question below or select an uploaded course PDF from the top-right selector for grounded explanations.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5 max-w-2xl w-full">
              {STARTER_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => sendPrompt(p)}
                  className="text-left p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/40 text-xs font-medium text-slate-700 shadow-xs transition cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, idx) => (
          <div key={idx} className={`flex items-start gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            {m.role === "assistant" && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[78%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap shadow-xs ${
                m.role === "user"
                  ? "bg-slate-900 text-white rounded-br-sm"
                  : "bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm"
              }`}
            >
              {m.content || "Thinking..."}
            </div>
            {m.role === "user" && (
              <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSend} className="bg-white border border-slate-200/80 rounded-2xl p-2 shadow-sm flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask any academic question or query your uploaded document..."
          className="flex-1 px-4 py-2.5 text-sm text-slate-900 focus:outline-none"
        />
        <button
          disabled={streaming || !input.trim()}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
}
