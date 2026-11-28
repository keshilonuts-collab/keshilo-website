"use client";
import { useActionState } from "react";
import { sendBulkEnquiry, type BulkState } from "./actions";
import Image from "next/image";

const OCCASIONS = ["Diwali / festival", "Corporate gifting", "Wedding / function", "Return gifts", "Resale / wholesale", "Other"];

export function BulkForm() {
  const [state, action, pending] = useActionState<BulkState, FormData>(sendBulkEnquiry, { ok: false, message: "" });
  if (state.ok) {
    return (
      <div className="card p-8 text-center" role="status">
        <Image src="/brand/tota.webp" alt="" width={425} height={720} className="mx-auto h-36 w-auto" />
        <h2 className="mt-3 font-display text-2xl font-bold text-forest">Thank you!</h2>
        <p className="mt-2 text-muted">{state.message}</p>
      </div>
    );
  }
  const f = "field py-2.5";
  return (
    <form action={action} className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
      <h2 className="font-display text-xl font-bold text-forest sm:col-span-2">Send an enquiry</h2>
      <div><label htmlFor="b-name" className="label">Your name *</label><input id="b-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className={f} /></div>
      <div><label htmlFor="b-company" className="label">Company (optional)</label><input id="b-company" name="company" maxLength={120} autoComplete="organization" className={f} /></div>
      <div><label htmlFor="b-phone" className="label">Mobile number *</label><input id="b-phone" name="phone" required maxLength={14} inputMode="tel" autoComplete="tel" className={f} /></div>
      <div><label htmlFor="b-email" className="label">Email (optional)</label><input id="b-email" name="email" type="email" maxLength={120} autoComplete="email" className={f} /></div>
      <div><label htmlFor="b-city" className="label">City</label><input id="b-city" name="city" maxLength={60} autoComplete="address-level2" className={f} /></div>
      <div><label htmlFor="b-occ" className="label">Occasion</label><select id="b-occ" name="occasion" className={f}>{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
      <div className="sm:col-span-2"><label htmlFor="b-qty" className="label">Approximate quantity / budget</label><input id="b-qty" name="quantity" maxLength={120} placeholder="e.g. 150 boxes of 250 g, ₹500 per box" className={f} /></div>
      <div className="sm:col-span-2"><label htmlFor="b-msg" className="label">Anything else?</label><textarea id="b-msg" name="message" maxLength={1000} rows={3} className={f} placeholder="Delivery date, branding, mix of dry fruits…" /></div>
      {/* honeypot: real people leave this empty */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {state.message && <p className="rounded-xl bg-red-50 p-3 text-[14px] text-red-800 sm:col-span-2" role="alert">{state.message}</p>}
      <button disabled={pending} className="btn-primary sm:col-span-2">{pending ? "Sending…" : "Send enquiry"}</button>
      <p className="text-[12px] text-muted sm:col-span-2">We’ll only use your details to reply to this enquiry.</p>
    </form>
  );
}
