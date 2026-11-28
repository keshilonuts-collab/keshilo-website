"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { isBuyable } from "@/lib/types";
import { useCart } from "./cart/CartProvider";

/** Size chips + Add to cart on product cards. Falls back to "View" when nothing is buyable yet. */
export function QuickAdd({ p }: { p: Product }) {
  const { add } = useCart();
  const buyable = p.variants.filter(isBuyable);
  const [sku, setSku] = useState(buyable[0]?.sku);
  if (!buyable.length) {
    return <Link href={`/product/${p.slug}`} className="btn-outline min-h-[40px] w-full px-3 text-[13px]">View details</Link>;
  }
  return (
    <div className="space-y-2">
      {buyable.length > 1 && (
        <div className="flex gap-1" role="radiogroup" aria-label="Pack size">
          {buyable.map((v) => (
            <button key={v.sku} type="button" role="radio" aria-checked={sku === v.sku} onClick={() => setSku(v.sku)}
              className={`min-h-[34px] flex-1 rounded-full border px-1 text-[12px] font-semibold transition ${sku === v.sku ? "border-forest bg-forest text-cream" : "border-line text-forest hover:border-forest"}`}>
              {v.label.replace(" ", "")}
            </button>
          ))}
        </div>
      )}
      <button type="button" onClick={() => sku && add(sku)} className="btn-primary min-h-[42px] w-full px-3 text-[14px]">Add to Cart</button>
    </div>
  );
}
