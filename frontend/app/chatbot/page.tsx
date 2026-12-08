"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Send,
  Bot,
  User,
  BookOpen,
  Sparkles,
  Plus,
  Loader2,
  FileText,
  X,
} from "lucide-react";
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
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    const todayKey = `studymate_greeted_${new Date().toISOString().slice(0, 10)}`;
    const alreadyGreetedToday = localStorage.getItem(todayKey);

    apiFetch<ChatMessage[]>("/chat/history")
      .then((hist) => {
        if (!alreadyGreetedToday) {
          localStorage.setItem(todayKey, "true");
          const greeting: ChatMessage = {
            role: "assistant",
            content:
              "Hi, I'm StudyMate! How can I help you today? Do you have any questions?",
          };
          setMessages([...hist, greeting]);
        } else {
          setMessages(hist);
        }
      })
      .catch(console.error);

    apiFetch<Material[]>("/materials/").then(setMaterials).catch(console.error);
  }, [router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name);
      formData.append("subject", "Chat Upload");

      const created = await apiFetch<{ id: number }>("/materials/", {
        method: "POST",
        body: formData,
      });
      const updatedList = await apiFetch<Material[]>("/materials/");
      setMaterials(updatedList);
      if (created?.id) setSelectedMaterial(created.id);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Uploaded "${file.name}". Ask me anything about this document!`,
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Please try a PDF or TXT file.";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Upload failed: ${msg}` },
      ]);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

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

  const activeDoc = materials.find((m) => m.id === selectedMaterial);

 return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-6 flex flex-col h-[calc(100dvh-56px)] lg:h-dvh overflow-hidden">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl px-3.5 sm:px-5 py-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                StudyMate AI Tutor
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 truncate">
              Tap + to attach notes or ask any question
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
          <select
            className="w-full sm:w-52 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500 truncate"
            value={selectedMaterial ?? ""}
            onChange={(e) =>
              setSelectedMaterial(e.target.value ? Number(e.target.value) : null)
            }
          >
            <option value="">General Academic Mode</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat Stream */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 px-1">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-2 space-y-5">
            <div className="space-y-1.5 max-w-md">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <Bot className="w-6 h-6" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                What are we studying today?
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tap + below to upload a PDF/TXT file or pick a starter prompt.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2 max-w-2xl w-full">
              {STARTER_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => sendPrompt(p)}
                  className="text-left p-3 rounded-xl bg-white border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/40 text-xs font-medium text-slate-700 shadow-xs transition cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2 sm:gap-3 ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {m.role === "assistant" && (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-3.5 sm:px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words shadow-xs ${
                m.role === "user"
                  ? "bg-slate-900 text-white rounded-br-sm"
                  : "bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm"
              }`}
            >
              {m.content || "Thinking..."}
            </div>
            {m.role === "user" && (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Active Document Chip */}
      {activeDoc && (
        <div className="mb-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between text-xs text-indigo-900 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span className="truncate font-medium">
              Chatting with: {activeDoc.title}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedMaterial(null)}
            className="text-indigo-500 hover:text-indigo-800 ml-2 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Composer with + Upload Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="bg-white border border-slate-200/80 rounded-2xl p-1.5 sm:p-2 shadow-sm flex items-center gap-1.5 sm:gap-2 shrink-0"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          onChange={handleQuickUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          title="Upload PDF or TXT"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 flex items-center justify-center shrink-0 transition cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-5 h-5" />
          )}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            uploading ? "Extracting document..." : "Ask a question or upload a file..."
          }
          className="flex-1 min-w-0 px-2 sm:px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none"
        />

        <button
          disabled={streaming || uploading || !input.trim()}
          className="inline-flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}