"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { WhatsAppIcon, ShieldIcon } from "@/components/Icons";
import { rupees } from "@/lib/format";
import { STORE, shippingFor } from "@/lib/config";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => RazorpayInstance }
}

export type SavedAddress = { id: string; label: string; name: string; phone: string; line1: string; line2: string; city: string; state: string; pincode: string; is_default: boolean };

const FIELDS = [
  { id: "name", label: "Full name", auto: "name", span: 2 },
  { id: "phone", label: "Mobile number", auto: "tel", type: "tel", mode: "tel" },
  { id: "email", label: "Email (optional)", auto: "email", type: "email", mode: "email", optional: true },
  { id: "line1", label: "House no., building, street", auto: "address-line1", span: 2 },
  { id: "line2", label: "Area, landmark (optional)", auto: "address-line2", span: 2, optional: true },
  { id: "city", label: "City", auto: "address-level2" },
  { id: "pincode", label: "PIN code", auto: "postal-code", mode: "numeric", max: 6 },
  { id: "state", label: "State", auto: "address-level1", span: 2 },
] as const;

type Form = Record<(typeof FIELDS)[number]["id"], string>;
const EMPTY: Form = { name: "", phone: "", email: "", line1: "", line2: "", city: "", pincode: "", state: "" };

/** UUID v4 — crypto.randomUUID only exists on https/localhost, so fall back (e.g. testing on a phone over LAN). */
function newKey(): string {
  const c: Crypto = globalThis.crypto;
  if (typeof c.randomUUID === "function") return c.randomUUID();
  const b = new Uint8Array(16);
  c.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function CheckoutForm({ addresses, accountEmail }: { addresses: SavedAddress[]; accountEmail: string }) {
  const { rows, subtotal, lines, clear, shop } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<Form>(EMPTY);
  // Second entry of the mobile number, to catch typos before the order is placed.
  const [phone2, setPhone2] = useState("");
  const [note, setNote] = useState("");
  const [gift, setGift] = useState({ on: false, message: "" });
  const [coupon, setCoupon] = useState({ input: "", code: "", discount: 0, msg: "", busy: false });
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const key = useRef<string>("");

  useEffect(() => {
    const def = addresses[0];
    if (def) { setForm({ ...EMPTY, ...def, email: accountEmail }); setPhone2(def.phone); return; }
    try {
      const saved = localStorage.getItem("keshilo-address");
      if (saved) { const f = { ...EMPTY, ...JSON.parse(saved) }; setForm(f); setPhone2(f.phone); }
      else if (accountEmail) setForm((f) => ({ ...f, email: accountEmail }));
    } catch { /* ignore */ }
  }, [addresses, accountEmail]);

  // New idempotency key whenever the order changes; same key for retries of the same order.
  const sig = JSON.stringify([lines, form, coupon.code, note, gift]);
  useEffect(() => { key.current = newKey(); }, [sig]);

  const discount = Math.min(coupon.discount, subtotal);
  const shipping = shippingFor(subtotal - discount, shop);
  const giftPaise = gift.on && shop.giftBag.enabled ? shop.giftBag.paise : 0;
  const total = subtotal - discount + shipping + giftPaise;

  async function applyCoupon() {
    const code = coupon.input.trim().toUpperCase();
    if (!code) return;
    setCoupon((c) => ({ ...c, busy: true, msg: "" }));
    const res = await fetch("/api/coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, items: lines }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) setCoupon({ input: code, code, discount: data.discount, msg: `${code} applied: you save ${rupees(data.discount)}`, busy: false });
    else setCoupon((c) => ({ ...c, code: "", discount: 0, msg: data.error ?? "Could not check the coupon.", busy: false }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const digits = (v: string) => v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits(form.phone))) { setError({ msg: "Enter a valid 10-digit mobile number.", field: "phone" }); document.getElementById("phone")?.focus(); return; }
    if (digits(form.phone) !== digits(phone2)) { setError({ msg: "The two mobile numbers don’t match. Please check and type it again.", field: "phone2" }); document.getElementById("phone2")?.focus(); return; }
    setBusy(true);
    try {
      try { localStorage.setItem("keshilo-address", JSON.stringify({ ...form, email: "" })); } catch { /* ignore */ }
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: key.current, items: lines, customer: form, coupon: coupon.code, note, giftBag: gift.on && shop.giftBag.enabled, giftMessage: gift.on ? gift.message : "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError({ msg: data.error ?? "Something went wrong", field: data.field?.replace("customer.", "") });
        if (data.field === "coupon") setCoupon((c) => ({ ...c, code: "", discount: 0 }));
        return;
      }

      if (data.mode === "whatsapp") {
        try { sessionStorage.setItem(`keshilo-wa-${data.orderNumber}`, data.waUrl); } catch { /* ignore */ }
        clear();
        router.push(`/order/success?no=${encodeURIComponent(data.orderNumber)}&via=whatsapp`);
        return;
      }

      if (!(await loadRazorpay()) || !window.Razorpay) {
        setError({ msg: "Could not load the payment window. Check your connection and try again." });
        return;
      }
      const rzp = new window.Razorpay({
        key: data.keyId, order_id: data.razorpayOrderId, amount: data.amount, currency: "INR",
        name: STORE.name, description: `Order ${data.orderNumber}`, image: "/icon.png",
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: "#173A26" },
        handler: async (r: RazorpayResponse) => {
          const v = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
          const out = await v.json().catch(() => ({}));
          if (v.ok) { clear(); router.push(`/order/success?no=${encodeURIComponent(out.orderNumber)}`); }
          else setError({ msg: `Payment received but we could not confirm it automatically. Please message us with order ${data.orderNumber}.` });
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on("payment.failed", (r) => setError({ msg: r.error?.description ?? "Payment failed. You can try again." }));
      rzp.open();
    } catch {
      setError({ msg: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  if (rows.length === 0) {
    return (
      <div className="card mt-8 p-10 text-center">
        <p className="font-serif text-2xl italic text-forest">Your cart is empty</p>
        <Link href="/shop" className="btn-primary mt-5">Shop now</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start" noValidate>
      <div className="space-y-6">
        <fieldset className="card p-5 sm:p-6">
          <legend className="px-1 font-display text-lg font-bold text-forest">Delivery details</legend>
          {addresses.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {addresses.map((a) => (
                <button key={a.id} type="button" onClick={() => { setForm({ ...EMPTY, ...a, email: form.email }); setPhone2(a.phone); }} className="rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-forest hover:border-forest">{a.label}: {a.city}</button>
              ))}
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-4">
            {FIELDS.map((f) => (
            <Fragment key={f.id}>
              <div className={"span" in f && f.span === 2 ? "col-span-2" : "col-span-2 sm:col-span-1"}>
                <label htmlFor={f.id} className="label">{f.label}</label>
                <input id={f.id} name={f.id} autoComplete={f.auto} type={"type" in f ? f.type : "text"} inputMode={"mode" in f ? f.mode : undefined}
                  maxLength={"max" in f ? f.max : 160} required={!("optional" in f)} value={form[f.id]}
                  onChange={(e) => setForm({ ...form, [f.id]: e.target.value })} aria-invalid={error?.field === f.id}
                  className={`field ${error?.field === f.id ? "border-red-500" : ""}`} />
                {f.id === "phone" && <p className="mt-1 text-[12px] text-muted">We’ll confirm your order on this number.</p>}
              </div>
              {f.id === "phone" && (() => {
                const d = (v: string) => v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
                const mismatch = d(phone2).length >= 10 && d(phone2) !== d(form.phone);
                const match = d(phone2).length === 10 && d(phone2) === d(form.phone);
                return (
                  <div key="phone2" className="col-span-2 sm:col-span-1">
                    <label htmlFor="phone2" className="label">Confirm mobile number</label>
                    <input id="phone2" name="phone2" type="tel" inputMode="tel" autoComplete="off" required maxLength={16} value={phone2}
                      onChange={(e) => setPhone2(e.target.value)} onPaste={(e) => e.preventDefault()} aria-invalid={mismatch || error?.field === "phone2"}
                      className={`field ${mismatch || error?.field === "phone2" ? "border-red-500" : match ? "border-forest" : ""}`} />
                    <p className={`mt-1 text-[12px] ${mismatch ? "text-red-700" : match ? "text-forest" : "text-muted"}`} aria-live="polite">
                      {mismatch ? "Numbers don’t match" : match ? "✓ Numbers match" : "Type the same number again"}
                    </p>
                  </div>
                );
              })()}
            </Fragment>
            ))}
            <div className="col-span-2">
              <label htmlFor="note" className="label">Note for us (optional)</label>
              <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} className="field" placeholder="Gift message, delivery instructions…" />
            </div>
          </div>
        </fieldset>
        {shop.giftBag.enabled && (
          <fieldset className="card flex gap-4 p-5 sm:p-6">
            <Image src="/brand/tota.webp" alt="Tota, the Keshilo parrot" width={425} height={720} className="h-20 w-auto shrink-0" />
            <div className="flex-1">
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={gift.on} onChange={(e) => setGift({ ...gift, on: e.target.checked })} className="mt-1 h-5 w-5 accent-[#173A26]" />
                <span><b className="text-forest">Add a {shop.giftBag.label}</b> <span className="text-muted">({shop.giftBag.paise ? rupees(shop.giftBag.paise) : "free"})</span><br /><span className="text-[13px] text-muted">Perfect if you’re sending this as a gift.</span></span>
              </label>
              {gift.on && (
                <div className="mt-3">
                  <label htmlFor="gift-msg" className="label">Gift message (optional)</label>
                  <textarea id="gift-msg" value={gift.message} onChange={(e) => setGift({ ...gift, message: e.target.value })} maxLength={200} rows={2} className="field" placeholder="Happy Diwali! With love, …" />
                </div>
              )}
            </div>
          </fieldset>
        )}
        <fieldset className="card p-5 sm:p-6">
          <legend className="px-1 font-display text-lg font-bold text-forest">How you’ll order</legend>
          {shop.online ? (
            <div className="mt-3 flex gap-3 rounded-xl border-2 border-forest bg-forest-soft p-4">
              <ShieldIcon className="h-6 w-6 shrink-0 text-forest" />
              <div><p className="font-semibold text-forest">Pay online with Razorpay</p><p className="text-[13px] text-muted">UPI · Debit/Credit cards · Netbanking · Wallets</p></div>
            </div>
          ) : (
            <div className="mt-3 flex gap-3 rounded-xl border-2 border-[#25D366] bg-[#25D366]/10 p-4">
              <WhatsAppIcon className="h-6 w-6 shrink-0 text-[#128C4B]" />
              <div>
                <p className="font-semibold text-forest">Confirm your order on WhatsApp</p>
                <p className="text-[13px] text-muted">We save your order and open WhatsApp with all the details filled in. Send the message and our team will confirm the order and share payment details.</p>
              </div>
            </div>
          )}
        </fieldset>
      </div>

      <aside className="card space-y-4 p-5 sm:p-6 lg:sticky lg:top-32">
        <h2 className="font-display text-lg font-bold text-forest">Order summary</h2>
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.sku} className="flex items-center gap-3 text-[14px]">
              <Image src={r.image} alt={`${r.name} ${r.label}`} width={48} height={48} className="h-12 w-12 rounded-md object-cover" />
              <span className="flex-1">{r.name}<br /><span className="text-muted">{r.label} × {r.qty}</span></span>
              <span className="font-semibold tabular-nums">{rupees(r.linePaise)}</span>
            </li>
          ))}
        </ul>
        <div>
          <label htmlFor="coupon" className="label">Coupon code</label>
          <div className="flex gap-2">
            <input id="coupon" value={coupon.input} onChange={(e) => setCoupon({ ...coupon, input: e.target.value.toUpperCase(), code: coupon.code && e.target.value.toUpperCase() !== coupon.code ? "" : coupon.code, discount: e.target.value.toUpperCase() !== coupon.code ? 0 : coupon.discount })} maxLength={24} className="field uppercase" autoComplete="off" />
            <button type="button" onClick={applyCoupon} disabled={coupon.busy || !coupon.input.trim()} className="btn-outline min-h-[48px] px-4">{coupon.busy ? "…" : "Apply"}</button>
          </div>
          {coupon.msg && <p className={`mt-1.5 text-[13px] ${coupon.code ? "text-forest" : "text-red-700"}`} role="status">{coupon.msg}</p>}
        </div>
        <dl className="space-y-1 border-t border-line pt-3 text-[14px] tabular-nums">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rupees(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-forest"><dt>Discount ({coupon.code})</dt><dd>−{rupees(discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{shipping === 0 ? "Free" : rupees(shipping)}</dd></div>
          {gift.on && shop.giftBag.enabled && <div className="flex justify-between"><dt className="text-muted">{shop.giftBag.label}</dt><dd>{giftPaise ? rupees(giftPaise) : "Free"}</dd></div>}
          <div className="flex justify-between font-display text-xl font-bold text-forest"><dt>Total</dt><dd>{rupees(total)}</dd></div>
        </dl>
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[14px] text-red-800">{error.msg}</div>}
        {shop.online ? (
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Please wait…" : `Pay ${rupees(total)} securely`}</button>
        ) : (
          <button type="submit" disabled={busy} className="btn w-full bg-[#25D366] text-white hover:brightness-95"><WhatsAppIcon />{busy ? "Saving your order…" : "Place order on WhatsApp"}</button>
        )}
        <p className="text-center text-[12px] text-muted">Prices and stock are re-checked on our server.</p>
      </aside>

      {/* Mobile: total + place order always reachable */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_20px_rgba(0,0,0,.08)] backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[12px] text-muted">Total</p>
          <p className="text-lg font-bold tabular-nums text-forest">{rupees(total)}</p>
        </div>
        <button type="submit" disabled={busy} className={`btn min-h-[46px] px-5 text-white ${shop.online ? "bg-forest" : "bg-[#25D366]"}`}>
          {shop.online ? <>{busy ? "Please wait…" : "Pay now"}</> : <><WhatsAppIcon />{busy ? "Saving…" : "Place order"}</>}
        </button>
      </div>
    </form>
  );
}
