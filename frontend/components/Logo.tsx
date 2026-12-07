import Link from "next/link";

interface LogoProps {
  href?: string;
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}

export default function Logo({ href = "/", variant = "dark", size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-3xl",
  }[size];

  const studyColor = variant === "light" ? "text-white" : "text-slate-900";
  const mateColor =
    variant === "light"
      ? "bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-200 bg-clip-text text-transparent"
      : "bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent";

  return (
    <Link href={href} className="inline-flex items-baseline select-none group">
      <span
        style={{ fontFamily: "var(--font-logo), Georgia, serif" }}
        className={`${sizeClasses} font-bold tracking-tight transition-opacity group-hover:opacity-90`}
      >
        <span className={studyColor}>Study</span>
        <span className={`${mateColor} italic font-extrabold`}>Mate</span>
      </span>
    </Link>
  );
}
