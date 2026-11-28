"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { CATEGORIES, fromPrice } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { ProductCard } from "@/components/ProductCard";
import { SearchIcon } from "@/components/Icons";

const PAGE = 8;

export function ShopClient({ products, initialCategory, initialQuery, lockCategory = false }: { products: Product[]; initialCategory: string; initialQuery: string; lockCategory?: boolean }) {
  const router = useRouter();
  const [cat, setCat] = useState(initialCategory);
  const [q, setQ] = useState(initialQuery);
  const [sort, setSort] = useState("featured");
  const [inStock, setInStock] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const list = useMemo(() => {
    const price = (p: Product, dir: 1 | -1) => fromPrice(p)?.price ?? (dir === 1 ? Infinity : -Infinity);
    const needle = q.trim().toLowerCase();
    let l = products.filter((p) => (!cat || p.category === cat) && (!needle || `${p.name} ${p.category} ${p.short}`.toLowerCase().includes(needle)));
    if (inStock) l = l.filter((p) => p.variants.some((v) => v.active && v.pricePaise !== null && v.stock > 0));
    if (sort === "low") l = [...l].sort((a, b) => price(a, 1) - price(b, 1));
    if (sort === "high") l = [...l].sort((a, b) => price(b, -1) - price(a, -1));
    if (sort === "az") l = [...l].sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }, [products, cat, q, sort, inStock]);

  const pick = (c: string) => {
    if (lockCategory) { router.push(c ? `/category/${c}` : "/shop"); return; }
    setCat(c); setShown(PAGE);
  };

  return (
    <div className="mt-6">
      <div className="relative">
        <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} type="search" placeholder="Search almonds, cashews, dates…" aria-label="Search products" className="field rounded-full pl-11" maxLength={60} />
        <SearchIcon className="absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
      </div>
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Categories">
        {[["", "All"] as const, ...CATEGORIES.map((c) => [c, CATEGORY_META[c].label] as const)].map(([k, label]) => (
          <button key={k} role="tab" aria-selected={cat === k} onClick={() => pick(k)} className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold ${cat === k ? "border-forest bg-forest text-cream" : "border-line bg-white text-forest"}`}>
            {k && <span className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ background: CATEGORY_META[k].color }} />}{label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px]">
        <label className="sr-only" htmlFor="sort">Sort</label>
        <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-[40px] rounded-full border border-line bg-white px-3">
          <option value="featured">Sort: Featured</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="az">Name A–Z</option>
        </select>
        <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="accent-[#173A26]" /> In stock only
        </label>
        <span className="text-muted" aria-live="polite">{list.length} product{list.length === 1 ? "" : "s"}</span>
      </div>

      {list.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <p className="font-serif text-2xl italic text-forest">Nothing matches that search</p>
          <button onClick={() => { setQ(""); setInStock(false); if (!lockCategory) setCat(""); }} className="btn-outline mt-4">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {list.slice(0, shown).map((p, i) => <ProductCard key={p.slug} p={p} priority={i < 4} />)}
          </div>
          {shown < list.length && (
            <div className="mt-8 text-center"><button onClick={() => setShown((s) => s + PAGE)} className="btn-outline">Load more</button></div>
          )}
        </>
      )}
    </div>
  );
}
