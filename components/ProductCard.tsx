import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { fromPrice } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { discountPct, rupees } from "@/lib/format";
import { QuickAdd } from "./QuickAdd";
import { WishButton } from "./WishButton";
import { StarIcon } from "./Icons";

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const from = fromPrice(p);
  const multi = p.variants.filter((v) => v.active && v.pricePaise !== null).length > 1;
  const off = from?.mrp ? discountPct(from.price, from.mrp) : 0;
  const save = from?.mrp && from.mrp > from.price ? from.mrp - from.price : 0;
  const outOfStock = from !== null && p.variants.every((v) => v.pricePaise === null || v.stock <= 0);
  const hover = p.images.find((src) => src !== p.image);
  const remote = (s: string) => s.startsWith("http");
  const meta = CATEGORY_META[p.category];
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-card">
      <Link href={`/product/${p.slug}`} className="relative block aspect-square overflow-hidden bg-cream" aria-label={p.name}>
        <Image src={p.image} alt={p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" priority={priority} unoptimized={remote(p.image)}
          className={`object-cover transition duration-500 ${hover ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />
        {hover && <Image src={hover} alt={`${p.name} pack`} fill sizes="(max-width: 640px) 50vw, 25vw" unoptimized={remote(hover)} className="object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
        <span className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {p.bestseller && <span className="rounded-md bg-forest px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-light">Bestseller</span>}
          {p.isNew && <span className="rounded-md bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-forest-ink">New</span>}
          {off > 0 && <span className="rounded-md bg-[#C2321C] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">{off}% off</span>}
        </span>
        {outOfStock && <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-muted">Out of stock</span>}
      </Link>
      <WishButton slug={p.slug} name={p.name} className="absolute right-2 top-2 h-9 w-9" />
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: meta.color === "#E7DCC2" ? "#8A6A22" : meta.color }}>{meta.label}</p>
        <h3 className="mt-0.5 line-clamp-2 text-[14px] font-bold leading-snug text-ink sm:text-[15px]"><Link href={`/product/${p.slug}`}>{p.name}</Link></h3>
        {p.rating && (
          <p className="mt-1 flex items-center gap-1 text-[12px] text-muted"><StarIcon className="h-3.5 w-3.5 text-gold" />{p.rating.avg.toFixed(1)} <span>({p.rating.count})</span></p>
        )}
        <div className="mt-2 min-h-[42px]">
          {from ? (
            <>
              <p className="flex flex-wrap items-baseline gap-x-1.5">
                {multi && <span className="text-[12px] text-muted">From</span>}
                <span className="text-[16px] font-bold tabular-nums text-forest">{rupees(from.price)}</span>
                {save > 0 && <s className="text-[12px] tabular-nums text-muted">{rupees(from.mrp!)}</s>}
              </p>
              {save > 0 && <p className="text-[12px] font-semibold text-[#128C4B]">Save {rupees(save)}</p>}
            </>
          ) : <p className="text-[13px] font-semibold italic text-muted">Price on request</p>}
        </div>
        <div className="mt-auto pt-3"><QuickAdd p={p} /></div>
      </div>
    </article>
  );
}
