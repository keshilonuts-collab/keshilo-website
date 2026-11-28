"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export default function ResetPage() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const router = useRouter();
  return (
    <section className="wrap max-w-md py-14">
      <h1 className="h-display text-center text-3xl">Set a new password</h1>
      <form
        className="card mt-8 space-y-4 p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = (await browserClient()?.auth.updateUser({ password: pw })) ?? { error: new Error("Not available") };
          if (error) setMsg(error.message);
          else router.push("/account");
        }}
      >
        <label htmlFor="pw" className="label">New password</label>
        <input id="pw" type="password" minLength={8} required className="field" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        {msg && <p role="alert" className="text-[14px] text-red-700">{msg}</p>}
        <button className="btn-primary w-full">Save password</button>
      </form>
    </section>
  );
}
