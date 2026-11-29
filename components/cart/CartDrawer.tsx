"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "./CartProvider";
import { rupees } from "@/lib/format";
import { QtyStepper } from "./QtyStepper";
import { CloseIcon } from "../Icons";

export function CartDrawer() {
  const { open, setOpen, rows, subtotal, shipping, total, setQty, remove, shop } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  const toFree = shop.freeShippingAbovePaise - subtotal;

  return (
    <div aria-hidden={!open} className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      <button aria-label="Close cart" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className={`absolute inset-0 bg-forest-ink/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
      <aside role="dialog" aria-label="Your cart" className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream-soft shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-bold text-forest">Your Cart</h2>
          <button tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-cream-deep" aria-label="Close"><CloseIcon /></button>
        </div>
        {rows.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="font-serif text-2xl italic text-forest">Your cart is empty</p>
            <Link tabIndex={open ? 0 : -1} href="/shop" onClick={() => setOpen(false)} className="btn-primary">Shop now</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {toFree > 0 && <p className="rounded-xl bg-forest-soft px-4 py-2.5 text-[13px] text-forest">Add <b>{rupees(toFree)}</b> more for free delivery</p>}
              {rows.map((r) => (
                <div key={r.sku} className="card flex gap-3 p-3">
                  <Image src={r.image} alt={`${r.name} ${r.label}`} width={80} height={80} className="h-20 w-20 rounded-lg object-cover" />
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <div>
                        <p className="text-[15px] font-semibold leading-tight">{r.name}</p>
                        <p className="text-[13px] text-muted">{r.label} · {rupees(r.pricePaise)}</p>
                      </div>
                      <button tabIndex={open ? 0 : -1} onClick={() => remove(r.sku)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-cream-deep" aria-label={`Remove ${r.name} ${r.label}`}><CloseIcon className="h-4 w-4" /></button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QtyStepper value={r.qty} onChange={(q) => setQty(r.sku, q)} small max={Math.min(20, r.stock)} />
                      <span className="font-semibold tabular-nums">{rupees(r.linePaise)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t border-line bg-white/70 p-5">
              <dl className="space-y-1 text-[14px] tabular-nums">
                <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rupees(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{shipping === 0 ? "Free" : rupees(shipping)}</dd></div>
                <div className="flex justify-between font-display text-lg font-bold text-forest"><dt>Total</dt><dd>{rupees(total)}</dd></div>
              </dl>
              <p className="text-[12px] text-muted">Have a coupon? Apply it at checkout.</p>
              <Link tabIndex={open ? 0 : -1} href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">Checkout</Link>
              <p className="text-center text-[12px] text-muted">{shop.online ? "UPI · Cards · Netbanking via Razorpay" : "Order confirmed on WhatsApp"}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
