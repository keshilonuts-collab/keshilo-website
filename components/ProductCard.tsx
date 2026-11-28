import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { fromPrice } from "@/lib/types";
import { Price } from "./Price";
import { QuickAdd } from "./QuickAdd";
import { WishButton } from "./WishButton";

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const from = fromPrice(p);
  const sizes = p.variants.map((v) => v.label.replace(" ", "")).join(" · ");
  const outOfStock = from !== null && p.variants.every((v) => v.pricePaise === null || v.stock <= 0);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-card">
      <Link href={`/product/${p.slug}`} className="relative block aspect-square overflow-hidden bg-cream" aria-label={p.name}>
        <Image src={p.image} alt={p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" priority={priority} />
        <span className="absolute left-0 top-3 rounded-r-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ background: p.accent, color: p.category === "cashews" ? "#3A2E18" : "#F7F0E1" }}>{p.category}</span>
        {outOfStock && <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-muted">Out of stock</span>}
      </Link>
      <WishButton slug={p.slug} name={p.name} className="absolute right-2 top-2" />
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="font-display text-[14px] font-bold leading-snug text-forest sm:text-[15px]"><Link href={`/product/${p.slug}`}>{p.name}</Link></h3>
        <p className="mt-0.5 text-[12px] text-muted">{sizes}</p>
        <div className="mt-2 min-h-[28px]">{from ? <span className="text-[12px] text-muted">From </span> : null}<Price price={from?.price ?? null} mrp={from?.mrp ?? null} size="sm" /></div>
        <div className="mt-auto pt-3"><QuickAdd p={p} /></div>
      </div>
    </article>
  );
}
