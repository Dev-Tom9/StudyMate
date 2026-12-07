"use client";
import Logo from "@/components/Logo";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, LayoutDashboard, MessageSquare, HelpCircle, BarChart3, LogOut, Sparkles } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState("Student");

  useEffect(() => {
    const saved = localStorage.getItem("studymate_user");
    if (saved) {
      try {
        setUserName(JSON.parse(saved).full_name || "Student");
      } catch {}
    }
  }, [pathname]);

  if (pathname === "/login" || pathname === "/register" || pathname === "/") return null;

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/materials", label: "Materials", icon: BookOpen },
    { href: "/chatbot", label: "AI Tutor", icon: MessageSquare },
    { href: "/quiz", label: "Quizzes", icon: HelpCircle },
    { href: "/progress", label: "Progress", icon: BarChart3 },
  ];

  const handleLogout = () => {
    localStorage.removeItem("studymate_token");
    localStorage.removeItem("studymate_user");
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Logo href="/dashboard" variant="dark" size="md" />

        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {userName}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}


