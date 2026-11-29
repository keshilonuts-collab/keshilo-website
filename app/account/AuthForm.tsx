"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export function AuthForm() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const nextParam = useSearchParams().get("next") ?? "";
  // Only same-site paths (blocks open redirects like //evil.com).
  const next = /^\/(?!\/)[\w\-/]*$/.test(nextParam) ? nextParam : "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserClient();
    if (!sb) return;
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (next) router.push(next);
        router.refresh();
      } else if (mode === "up") {
        const { error } = await sb.auth.signUp({
          email, password,
          options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/account` },
        });
        if (error) throw error;
        setMsg({ ok: true, text: "Check your email to confirm your account, then sign in." });
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/account/reset` });
        if (error) throw error;
        setMsg({ ok: true, text: "If that email has an account, a reset link is on its way." });
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      // An HTML page instead of JSON means the login server (Supabase) is paused, down or misconfigured.
      const unreachable = /not valid JSON|Unexpected token|Failed to fetch|NetworkError|Load failed/i.test(raw);
      setMsg({ ok: false, text: unreachable ? "We can’t reach the login server right now. Please try again in a few minutes." : raw || "Something went wrong" });
      if (unreachable) console.error("Supabase auth unreachable:", raw);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mt-8 space-y-4 p-6">
      <div className="grid grid-cols-2 rounded-full bg-cream-deep p-1 text-[14px] font-semibold">
        <button type="button" onClick={() => setMode("in")} className={`min-h-[40px] rounded-full ${mode === "in" ? "bg-white shadow" : ""}`}>Sign in</button>
        <button type="button" onClick={() => setMode("up")} className={`min-h-[40px] rounded-full ${mode === "up" ? "bg-white shadow" : ""}`}>Create account</button>
      </div>
      {mode === "up" && (
        <div><label htmlFor="name" className="label">Full name</label><input id="name" className="field" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
      )}
      <div><label htmlFor="email" className="label">Email</label><input id="email" type="email" className="field" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      {mode !== "reset" && (
        <div><label htmlFor="password" className="label">Password</label><input id="password" type="password" minLength={8} className="field" autoComplete={mode === "up" ? "new-password" : "current-password"} required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      )}
      {msg && <p role="status" className={`rounded-xl p-3 text-[14px] ${msg.ok ? "bg-forest-soft text-forest" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}
      <button disabled={busy} className="btn-primary w-full">{busy ? "Please wait…" : mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}</button>
      <button type="button" onClick={() => setMode(mode === "reset" ? "in" : "reset")} className="w-full text-center text-[13px] text-muted underline">
        {mode === "reset" ? "Back to sign in" : "Forgot password?"}
      </button>
    </form>
  );
}
