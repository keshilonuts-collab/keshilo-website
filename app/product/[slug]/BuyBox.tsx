"use client";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { QtyStepper } from "@/components/cart/QtyStepper";
import { Price } from "@/components/Price";
import { WhatsAppIcon } from "@/components/Icons";
import { whatsappUrl } from "@/lib/config";
import { rupees } from "@/lib/format";
import type { Product } from "@/lib/types";

export function BuyBox({ product, whatsapp }: { product: Product; whatsapp: string }) {
  const { add } = useCart();
  const variants = product.variants.filter((v) => v.active);
  const first = variants.find((v) => v.pricePaise !== null && v.stock > 0) ?? variants[0];
  const [sku, setSku] = useState(first?.sku);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const v = variants.find((x) => x.sku === sku);
  if (!v) return <p className="mt-6 text-muted">This product is not available right now.</p>;
  const priced = v.pricePaise !== null;
  const inStock = v.stock > 0;
  const max = Math.min(20, v.stock);

  return (
    <div className="mt-6 space-y-5">
      <div className="min-h-[40px]"><Price price={v.pricePaise} mrp={v.mrpPaise} size="lg" />{priced && <p className="text-[12px] text-muted">Inclusive of all taxes</p>}</div>
      <fieldset>
        <legend className="label">Pack size</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {variants.map((x) => (
            <button key={x.sku} type="button" role="radio" aria-checked={x.sku === sku} onClick={() => { setSku(x.sku); setQty(1); setAdded(false); }}
              className={`min-h-[46px] min-w-[84px] rounded-xl border-2 px-4 text-[14px] font-semibold transition ${x.sku === sku ? "border-forest bg-forest text-cream" : "border-line bg-white text-forest hover:border-forest"} ${x.pricePaise === null || x.stock <= 0 ? "opacity-60" : ""}`}>
              {x.label}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="text-[13px] text-muted">SKU: <span className="font-mono">{v.sku}</span> · {!priced ? "Price on request" : inStock ? (v.stock <= 5 ? <b className="text-gold-dark">Only {v.stock} left</b> : <span className="text-forest">In stock</span>) : <b className="text-red-700">Out of stock</b>}</p>
      {priced && inStock && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_20px_rgba(0,0,0,.08)] backdrop-blur lg:hidden">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[12px] text-muted">{product.name} · {v.label}</p>
            <p className="font-bold tabular-nums text-forest">{rupees(v.pricePaise! * qty)}</p>
          </div>
          <button type="button" onClick={() => { if (add(v.sku, qty)) setAdded(true); }} className="btn-primary min-h-[46px] px-6">{added ? "Add more" : "Add to Cart"}</button>
        </div>
      )}
      {priced && inStock ? (
        <div className="flex flex-wrap items-center gap-3">
          <QtyStepper value={qty} onChange={(q) => setQty(Math.max(1, Math.min(max, q)))} max={max} />
          <button type="button" onClick={() => { if (add(v.sku, qty)) setAdded(true); }} className="btn-primary flex-1">
            {added ? "Added — add more" : "Add to Cart"} · <span className="tabular-nums">{rupees(v.pricePaise! * qty)}</span>
          </button>
          {qty > 1 && <p className="w-full text-[13px] text-muted" aria-live="polite">{qty} × {rupees(v.pricePaise!)} = <b className="text-forest">{rupees(v.pricePaise! * qty)}</b></p>}
        </div>
      ) : (
        <a href={whatsappUrl(whatsapp, `Hi Keshilo Nuts! I'm interested in ${product.name} (${v.label}). Please share the price and availability.`)} target="_blank" rel="noopener noreferrer" className="btn w-full bg-[#25D366] text-white hover:brightness-95">
          <WhatsAppIcon /> {priced ? "Ask when it's back in stock" : "Ask price on WhatsApp"}
        </a>
      )}
    </div>
  );
}
