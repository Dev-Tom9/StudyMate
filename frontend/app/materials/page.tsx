"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  UploadCloud,
  FileText,
  Trash2,
  Loader2,
  FolderOpen,
  Search,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { apiFetch, getToken } from "@/lib/api";
import { Material } from "@/types";

export default function MaterialsPage() {
  const router = useRouter();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadMaterials = () => apiFetch<Material[]>("/materials/").then(setMaterials).catch(console.error);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    loadMaterials();
  }, [router]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title || file.name);
      formData.append("subject", subject || "General");

      await apiFetch("/materials/", { method: "POST", body: formData });
      setTitle("");
      setSubject("");
      setFile(null);
      loadMaterials();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/materials/${id}`, { method: "DELETE" });
    loadMaterials();
  };

  const filtered = materials.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Study Materials Vault</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload lecture PDFs and study guides to power document-grounded AI answers and quizzes.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by title or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Upload Card */}
      <form onSubmit={handleUpload} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Document Title</label>
            <input
              type="text"
              placeholder="e.g. Week 4 — Operating Systems Kernel"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Course / Subject</label>
            <input
              type="text"
              placeholder="e.g. CSC 302"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 hover:border-indigo-400 rounded-2xl p-8 cursor-pointer bg-indigo-50/30 hover:bg-indigo-50/60 transition">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>
          <span className="text-sm font-semibold text-slate-800">
            {file ? file.name : "Drop your PDF or TXT file here, or click to browse"}
          </span>
          <span className="text-xs text-slate-400 mt-1">Automatic text extraction for instant AI indexing</span>
          <input
            type="file"
            accept=".pdf,.txt"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>

        <div className="flex justify-end">
          <button
            disabled={uploading || !file}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 shadow-xs transition cursor-pointer"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
            {uploading ? "Extracting & Indexing..." : "Upload to Vault"}
          </button>
        </div>
      </form>

      {/* Materials Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500">
            <FolderOpen className="w-9 h-9 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">No study documents found</p>
            <p className="text-xs text-slate-400 mt-1">Upload a lecture PDF above to get started.</p>
          </div>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">{m.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md">
                        {m.subject}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(m.uploaded_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  title="Delete document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <Link
                  href="/chatbot"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                  Chat with File
                </Link>
                <Link
                  href="/quiz"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                  Generate Quiz
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}