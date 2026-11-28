"use client";
import { useFormStatus } from "react-dom";

export function Submit({ children, variant = "primary", className = "", confirm }: { children: React.ReactNode; variant?: "primary" | "outline" | "danger" | "gold"; className?: string; confirm?: string }) {
  const { pending } = useFormStatus();
  const v = variant === "danger" ? "btn border border-red-300 text-red-700 hover:bg-red-50" : variant === "outline" ? "btn-outline" : variant === "gold" ? "btn-gold" : "btn-primary";
  return (
    <button type="submit" disabled={pending} className={`${v} min-h-[40px] px-4 text-[14px] ${className}`}
      onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {pending ? "Saving…" : children}
    </button>
  );
}
