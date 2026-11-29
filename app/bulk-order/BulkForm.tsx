"use client";
import { useActionState } from "react";
import { sendBulkEnquiry, type BulkState } from "./actions";
import Image from "next/image";

export const OCCASIONS = ["Wedding / anniversary", "Diwali / festival", "Corporate gifting", "Party / birthday", "Return gifts", "Griha pravesh / pooja", "Baby shower / naming", "Resale / wholesale", "Other"];
export const CUSTOMISE = ["Names / date on box", "Company logo", "Message card", "Choose dry fruit mix", "Ribbon / colour theme", "No customisation"];

export function BulkForm() {
  const [state, action, pending] = useActionState<BulkState, FormData>(sendBulkEnquiry, { ok: false, message: "" });
  if (state.ok) {
    return (
      <div className="card p-8 text-center" role="status">
        <Image src="/brand/tota.webp" alt="Tota, the Keshilo parrot" width={425} height={720} className="mx-auto h-36 w-auto" />
        <h2 className="mt-3 font-display text-2xl font-bold text-forest">Thank you!</h2>
        <p className="mt-2 text-muted">{state.message}</p>
      </div>
    );
  }
  const f = "field py-2.5";
  return (
    <form action={action} className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
      <div><label htmlFor="b-name" className="label">Your name *</label><input id="b-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className={f} /></div>
      <div><label htmlFor="b-company" className="label">Company / family name</label><input id="b-company" name="company" maxLength={120} autoComplete="organization" className={f} /></div>
      <div><label htmlFor="b-phone" className="label">Mobile number *</label><input id="b-phone" name="phone" required maxLength={14} inputMode="tel" autoComplete="tel" className={f} /></div>
      <div><label htmlFor="b-email" className="label">Email (optional)</label><input id="b-email" name="email" type="email" maxLength={120} autoComplete="email" className={f} /></div>
      <div><label htmlFor="b-occ" className="label">Occasion</label><select id="b-occ" name="occasion" className={f}>{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
      <div><label htmlFor="b-date" className="label">Needed by</label><input id="b-date" name="needed_by" type="date" className={f} /></div>
      <div><label htmlFor="b-city" className="label">Delivery city</label><input id="b-city" name="city" maxLength={60} autoComplete="address-level2" className={f} /></div>
      <div><label htmlFor="b-qty" className="label">Quantity / budget per box</label><input id="b-qty" name="quantity" maxLength={120} placeholder="e.g. 200 boxes, ₹400 each" className={f} /></div>
      <fieldset className="sm:col-span-2">
        <legend className="label">Customisation you want</legend>
        <div className="flex flex-wrap gap-2">
          {CUSTOMISE.map((c) => (
            <label key={c} className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-[13px] has-[:checked]:border-forest has-[:checked]:bg-forest-soft">
              <input type="checkbox" name="customise" value={c} className="accent-[#173A26]" />{c}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2"><label htmlFor="b-msg" className="label">Tell us more</label><textarea id="b-msg" name="message" maxLength={1000} rows={3} className={f} placeholder="Names to print, colour theme, dry fruits you like, delivery details…" /></div>
      {/* honeypot: real people leave this empty */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {state.message && <p className="rounded-xl bg-red-50 p-3 text-[14px] text-red-800 sm:col-span-2" role="alert">{state.message}</p>}
      <button disabled={pending} className="btn-primary sm:col-span-2">{pending ? "Sending…" : "Send enquiry"}</button>
      <p className="text-[12px] text-muted sm:col-span-2">Customisation is available on bulk orders only. We’ll only use your details to reply to this enquiry.</p>
    </form>
  );
}
