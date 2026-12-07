"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  Bell,
  Palette,
  Bot,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { apiFetch, getToken } from "@/lib/api";
import { Sign } from "crypto";

type TabKey = "profile" | "security" | "notifications" | "appearance" | "chatbot" | "logout";

interface Preferences {
  notifications: {
    quiz_reminders: boolean;
    study_streaks: boolean;
    ai_tips: boolean;
  };
  appearance: {
    theme: "light" | "slate";
    compact_sidebar: boolean;
  };
  chatbot: {
    explanation_style: "concise" | "balanced" | "detailed";
    auto_cite: boolean;
  };
}

const DEFAULT_PREFS: Preferences = {
  notifications: { quiz_reminders: true, study_streaks: true, ai_tips: true },
  appearance: { theme: "light", compact_sidebar: false },
  chatbot: { explanation_style: "balanced", auto_cite: true },
};

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("profile");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    apiFetch<any>("/auth/me")
      .then((u) => {
        setFullName(u.full_name || "");
        setEmail(u.email || "");
        if (u.preferences) setPrefs({ ...DEFAULT_PREFS, ...u.preferences });
      })
      .catch(console.error);
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<any>("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ full_name: fullName, email }),
      });
      localStorage.setItem("studymate_user", JSON.stringify(res.user));
      showToast("success", "Profile updated in real time.");
    } catch (err: any) {
      showToast("error", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) {
      showToast("error", "New passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/auth/password", {
        method: "PUT",
        body: JSON.stringify({
          current_password: passwords.current,
          new_password: passwords.next,
        }),
      });
      setPasswords({ current: "", next: "", confirm: "" });
      showToast("success", "Password changed successfully.");
    } catch (err: any) {
      showToast("error", err.message);
    } finally {
      setSaving(false);
    }
  };

  const syncPreferences = async (updated: Preferences) => {
    setPrefs(updated);
    if (typeof document !== "undefined") {
      document.body.style.backgroundColor = updated.appearance.theme === "slate" ? "#e2e8f0" : "#f8fafc";
    }
    try {
      const res = await apiFetch<any>("/auth/preferences", {
        method: "PUT",
        body: JSON.stringify({ preferences: updated }),
      });
      localStorage.setItem("studymate_user", JSON.stringify(res.user));
      showToast("success", "Preferences synced live.");
    } catch (err: any) {
      showToast("error", err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("studymate_token");
    localStorage.removeItem("studymate_user");
    router.push("/login");
  };

  const tabs: { key: TabKey; label: string; icon: any; danger?: boolean }[] = [
    { key: "profile", label: "Profile Settings", icon: User },
    { key: "security", label: "Password and Security", icon: Lock },
    { key: "notifications", label: "Notification Settings", icon: Bell },
    { key: "appearance", label: "Appearance Settings", icon: Palette },
    { key: "chatbot", label: "Chatbot Preferences", icon: Bot },
    { key: "logout", label: "Logout", icon: LogOut, danger: true },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="pb-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Workspace Settings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure your account, security, appearance, and AI Tutor behavior in real time.
          </p>
        </div>

        {toast && (
          <div
            className={`flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl border shadow-xs ${
              toast.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{toast.text}</span>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Left Settings Sub-Nav */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-2.5 h-fit space-y-1 shadow-xs">
          {tabs.map(({ key, label, icon: Icon, danger }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? danger
                      ? "bg-rose-600 text-white"
                      : "bg-indigo-600 text-white shadow-xs"
                    : danger
                    ? "text-rose-600 hover:bg-rose-50"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Settings Content Panel */}
        <div className="md:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="space-y-5 max-w-lg">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Profile Settings</h2>
                <p className="text-xs text-slate-500 mt-0.5">Update your display name and university email address.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Student Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                disabled={saving}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Profile
              </button>
            </form>
          )}

          {activeTab === "security" && (
            <form onSubmit={handleUpdatePassword} className="space-y-5 max-w-lg">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Password and Security</h2>
                  <p className="text-xs text-slate-500">Verify your current password to set a new credential.</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Password</label>
                <input
                  type="password"
                  required
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={passwords.next}
                  onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Password
              </button>
            </form>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Notification Settings</h2>
                <p className="text-xs text-slate-500 mt-0.5">Changes save automatically to your account.</p>
              </div>
              {[
                { key: "quiz_reminders", title: "Practice Quiz Reminders", desc: "Get nudges to review uploaded study materials with quizzes." },
                { key: "study_streaks", title: "Daily Study Streak Alerts", desc: "Track consecutive days of active learning in your workspace." },
                { key: "ai_tips", title: "AI Study Insights", desc: "Receive suggestions when weak quiz topics are detected." },
              ].map((item) => {
                const checked = prefs.notifications[item.key as keyof Preferences["notifications"]];
                return (
                  <div key={item.key} className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        syncPreferences({
                          ...prefs,
                          notifications: { ...prefs.notifications, [item.key]: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Appearance Settings</h2>
                <p className="text-xs text-slate-500 mt-0.5">Customize workspace contrast and layout density in real time.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { id: "light", name: "Crisp Daylight", desc: "Clean bright surface for daytime study" },
                  { id: "slate", name: "Soft Slate Contrast", desc: "Reduced glare for extended reading" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      syncPreferences({
                        ...prefs,
                        appearance: { ...prefs.appearance, theme: t.id as "light" | "slate" },
                      })
                    }
                    className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                      prefs.appearance.theme === t.id
                        ? "border-indigo-600 bg-indigo-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-800">{t.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "chatbot" && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Chatbot Preferences</h2>
                <p className="text-xs text-slate-500 mt-0.5">Control how StudyMate AI explains concepts during live tutoring.</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Explanation Depth</p>
                <div className="grid gap-3">
                  {[
                    { id: "concise", label: "Concise Summary", desc: "Short bullet points and fast definitions" },
                    { id: "balanced", label: "Balanced Academic", desc: "Clear explanations with practical examples" },
                    { id: "detailed", label: "Deep Step-by-Step", desc: "Comprehensive breakdowns for exam prep" },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        syncPreferences({
                          ...prefs,
                          chatbot: {
                            ...prefs.chatbot,
                            explanation_style: mode.id as "concise" | "balanced" | "detailed",
                          },
                        })
                      }
                      className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                        prefs.chatbot.explanation_style === mode.id
                          ? "border-indigo-600 bg-indigo-50/50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-sm font-semibold text-slate-800">{mode.label}</p>
                      <p className="text-xs text-slate-500 mt-1">{mode.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Source Citation References</p>
                  <p className="text-xs text-slate-500 mt-1">Reference key sections when answering from uploaded PDFs.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.chatbot.auto_cite}
                  onChange={(e) =>
                    syncPreferences({
                      ...prefs,
                      chatbot: { ...prefs.chatbot, auto_cite: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>
          )}

          {activeTab === "logout" && (
            <div className="space-y-5 max-w-lg">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Sign Out of StudyMate</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Your study materials, chat history, and quiz analytics are safely saved in your account. You can sign back in anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Confirm Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}