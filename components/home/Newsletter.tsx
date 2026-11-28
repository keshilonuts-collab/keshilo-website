"use client";
import { useActionState } from "react";
import { subscribe } from "@/app/actions";

export function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, { ok: false, message: "" });
  return (
    <section className="wrap py-12">
      <div className="rounded-3xl border border-line bg-white p-7 text-center sm:p-10">
        <h2 className="h-display text-2xl">Subscribe for updates</h2>
        <p className="mt-2 text-muted">New packs, festive offers and restocks. No spam.</p>
        {state.ok ? (
          <p className="mt-5 font-semibold text-forest" role="status">{state.message}</p>
        ) : (
          <form action={action} className="mx-auto mt-5 flex max-w-md flex-col gap-2 sm:flex-row">
            <label htmlFor="nl-email" className="sr-only">Email</label>
            <input id="nl-email" name="email" type="email" required maxLength={120} placeholder="Your email" className="field flex-1" />
            <button disabled={pending} className="btn-primary">{pending ? "…" : "Subscribe"}</button>
          </form>
        )}
        {!state.ok && state.message && <p className="mt-2 text-[14px] text-red-700" role="alert">{state.message}</p>}
      </div>
    </section>
  );
}
