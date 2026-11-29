"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { fromPrice, isBuyable } from "@/lib/types";
import { rupees } from "@/lib/format";
import { useCart } from "./cart/CartProvider";

/**
 * Price + size chips + Add to cart on product cards. The price follows the selected pack size,
 * so picking 250 g shows the 250 g price. Falls back to "View details" when nothing is buyable yet.
 */
export function QuickAdd({ p }: { p: Product }) {
  const { add } = useCart();
  const buyable = p.variants.filter(isBuyable);
  // All switched-on sizes are shown; ones without a price or stock appear crossed out.
  const sizes = p.variants.filter((v) => v.active);
  const [sku, setSku] = useState(buyable[0]?.sku);
  const selected = buyable.find((v) => v.sku === sku) ?? buyable[0];

  // Nothing can be added right now: show the lowest price (if any) and a link to the product page.
  if (!selected) {
    const from = fromPrice(p);
    return (
      <>
        <div className="mt-2 min-h-[42px]">
          {from
            ? <p className="flex items-baseline gap-x-1.5"><span className="text-[12px] text-muted">From</span><span className="text-[16px] font-bold tabular-nums text-forest">{rupees(from.price)}</span></p>
            : <p className="text-[13px] font-semibold italic text-muted">Price on request</p>}
        </div>
        <div className="mt-auto pt-3">
          <Link href={`/product/${p.slug}`} className="btn-outline min-h-[40px] w-full px-3 text-[13px]">View details</Link>
        </div>
      </>
    );
  }

  const mrp = selected.mrpPaise && selected.mrpPaise > selected.pricePaise ? selected.mrpPaise : 0;
  return (
    <>
      <div className="mt-2 min-h-[42px]" aria-live="polite">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[16px] font-bold tabular-nums text-forest">{rupees(selected.pricePaise)}</span>
          {mrp > 0 && <s className="text-[12px] tabular-nums text-muted">{rupees(mrp)}</s>}
          {sizes.length > 1 && <span className="text-[12px] text-muted">/ {selected.label}</span>}
        </p>
        {mrp > 0 && <p className="text-[12px] font-semibold text-[#128C4B]">Save {rupees(mrp - selected.pricePaise)}</p>}
      </div>
      <div className="mt-auto space-y-2 pt-3">
        {sizes.length > 1 && (
          <div className="flex gap-1" role="radiogroup" aria-label="Pack size">
            {sizes.map((v) => {
              const ok = isBuyable(v);
              return (
                <button key={v.sku} type="button" role="radio" aria-checked={selected.sku === v.sku} disabled={!ok} onClick={() => setSku(v.sku)}
                  title={ok ? undefined : v.pricePaise === null ? "Price on request" : "Out of stock"}
                  className={`min-h-[34px] flex-1 rounded-full border px-1 text-[12px] font-semibold transition ${selected.sku === v.sku ? "border-forest bg-forest text-cream" : ok ? "border-line text-forest hover:border-forest" : "cursor-not-allowed border-dashed border-line text-muted line-through opacity-60"}`}>
                  {v.label.replace(" ", "")}
                </button>
              );
            })}
          </div>
        )}
        <button type="button" onClick={() => add(selected.sku)} className="btn-primary min-h-[42px] w-full px-3 text-[14px]">Add to Cart</button>
      </div>
    </>
  );
}
