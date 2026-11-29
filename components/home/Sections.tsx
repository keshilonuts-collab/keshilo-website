import Image from "next/image";
import Link from "next/link";
import { CATEGORY_META } from "@/lib/categories";
import type { Reel, Review } from "@/lib/content";
import { type Product } from "@/lib/types";
import { NAV_CATS } from "../Header";
import { instagramUrl } from "@/lib/config";
import { ProductCard } from "../ProductCard";
import { ArrowIcon, BoxIcon, GemIcon, InstagramIcon, LeafIcon, PlayIcon, ShieldIcon, StarIcon, TruckIcon } from "../Icons";

export function SectionTitle({ eyebrow, title, href, link = "View all" }: { eyebrow?: string; title: string; href?: string; link?: string }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="h-display mt-2 text-2xl sm:text-3xl">{title}</h2>
      </div>
      {href && <Link href={href} className="inline-flex min-h-[40px] shrink-0 items-center gap-1 text-[14px] font-semibold text-forest hover:text-gold-dark">{link}<ArrowIcon className="h-4 w-4" /></Link>}
    </div>
  );
}

export function Categories() {
  return (
    <section id="categories" className="wrap scroll-mt-28 py-14 sm:py-20">
      <SectionTitle eyebrow="Shop by category" title="Pick your favourite" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        {NAV_CATS.map((c) => {
          const m = CATEGORY_META[c];
          return (
            <li key={c}>
              <Link href={`/category/${c}`} className="group block overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-card">
                <div className="relative aspect-square overflow-hidden bg-cream">
                  <Image src={m.image} alt={m.label} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-110" />
                </div>
                <div className="flex items-center justify-between px-3 py-3" style={{ background: m.color, color: m.text }}>
                  <span className="font-display text-[14px] font-bold tracking-wide">{m.label}</span>
                  <ArrowIcon className="h-4 w-4 opacity-80 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ProductGrid({ title, eyebrow, products, href }: { title: string; eyebrow: string; products: Product[]; href?: string }) {
  if (!products.length) return null;
  return (
    <section className="wrap py-10 sm:py-14">
      <SectionTitle eyebrow={eyebrow} title={title} href={href} />
      <div className={`grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 ${products.length % 4 === 0 ? "lg:grid-cols-4" : ""}`}>
        {products.map((p, i) => <ProductCard key={p.slug} p={p} priority={i < 2} />)}
      </div>
    </section>
  );
}

export function ProductRail({ title, eyebrow, products }: { title: string; eyebrow: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="bg-cream py-14 sm:py-16">
      <div className="wrap">
        <SectionTitle eyebrow={eyebrow} title={title} href="/shop" />
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {products.map((p) => <div key={p.slug} className="w-[62%] shrink-0 snap-start sm:w-auto"><ProductCard p={p} /></div>)}
        </div>
      </div>
    </section>
  );
}

export function Reels({ reels, instagram }: { reels: Reel[]; instagram: string }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap">
        <div className="overflow-hidden rounded-3xl bg-forest-deep p-5 text-cream sm:p-8 lg:grid lg:grid-cols-[230px_1fr] lg:gap-8">
          <div className="mb-6 lg:mb-0 lg:self-center">
            <InstagramIcon className="h-10 w-10 text-gold" />
            <h2 className="mt-3 font-display text-2xl font-bold">Our Reels</h2>
            <p className="mt-1 text-[14px] text-cream/70">Stay connected with Keshilo</p>
            <a href={instagramUrl(instagram)} target="_blank" rel="noopener noreferrer" className="btn mt-4 min-h-[42px] bg-cream px-5 text-[14px] text-forest hover:bg-white">Follow @{instagram}</a>
          </div>
          {reels.length ? (
            <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              {reels.map((r) => (
                <li key={r.id} className="w-[44%] shrink-0 snap-start sm:w-[180px]">
                  <a href={r.permalink || instagramUrl(instagram)} target="_blank" rel="noopener noreferrer" className="group relative block aspect-[9/16] overflow-hidden rounded-2xl bg-forest">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.cover_url || r.media_url} alt={r.caption ? r.caption.slice(0, 100) : "Keshilo Nuts on Instagram"} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    {r.kind === "reel" && <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-forest"><PlayIcon /></span>}
                    {r.caption && <span className="absolute inset-x-0 bottom-0 line-clamp-2 bg-gradient-to-t from-black/75 to-transparent p-2.5 pt-8 text-[12px] leading-snug">{r.caption}</span>}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <a href={instagramUrl(instagram)} target="_blank" rel="noopener noreferrer" className="group relative flex min-h-[220px] items-center overflow-hidden rounded-2xl">
              <Image src="/images/promo-falling.webp" alt="Almonds, cashews and pistachios falling into a bowl" fill sizes="(max-width: 1024px) 100vw, 70vw" className="object-cover opacity-60 transition duration-700 group-hover:scale-105" />
              <span className="relative px-6 font-serif text-2xl italic text-cream sm:text-3xl">Fresh reels are on their way.<br /><span className="text-gold-light">Follow us on Instagram →</span></span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function ShopTheLook({ reels, products }: { reels: Reel[]; products: Product[] }) {
  const looks = reels.filter((r) => r.productSlugs.length).slice(0, 3);
  if (!looks.length) return null;
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return (
    <section className="wrap py-12 sm:py-16">
      <SectionTitle eyebrow="As seen on Instagram" title="Shop the Look" />
      <div className="grid gap-5 md:grid-cols-3">
        {looks.map((r) => (
          <article key={r.id} className="card overflow-hidden">
            <a href={r.permalink || "#"} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/5] bg-forest">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.cover_url || r.media_url} alt={r.caption ? r.caption.slice(0, 100) : "Keshilo look"} loading="lazy" className="h-full w-full object-cover" />
            </a>
            <ul className="divide-y divide-line">
              {r.productSlugs.flatMap((s) => { const p = bySlug.get(s); return p ? [p] : []; }).map((p) => (
                <li key={p.slug}>
                  <Link href={`/product/${p.slug}`} className="flex items-center gap-3 p-3 hover:bg-cream">
                    <Image src={p.image} alt={p.name} width={48} height={48} className="h-12 w-12 rounded-lg object-cover" />
                    <span className="flex-1 text-[14px] font-semibold text-forest">{p.name}</span>
                    <ArrowIcon className="h-4 w-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BrandStory() {
  return (
    <section className="wrap py-12 sm:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-line bg-white md:grid-cols-2">
        <div className="relative aspect-[4/3] md:aspect-auto">
          <Image src="/images/lifestyle-bowls.webp" alt="Bowls of cashews, dates, almonds, raisins and walnuts on a wooden table" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-12">
          <p className="eyebrow">Our story</p>
          <h2 className="h-display mt-3 text-3xl">Nature’s finest, packed with care</h2>
          <p className="mt-4 leading-relaxed text-muted">Keshilo Nuts began with a simple idea: dry fruits you would be proud to keep at home and happy to gift. Every pack is chosen with care and sealed in a resealable pouch, so the last handful tastes as good as the first.</p>
          <Link href="/about" className="mt-6 inline-flex items-center gap-1 font-semibold text-forest hover:text-gold-dark">Know more <ArrowIcon className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}

export function WhyKeshilo({ online }: { online: boolean }) {
  const items = [
    { icon: <LeafIcon className="h-7 w-7" />, title: "Carefully Sourced", text: "Chosen for size, colour and taste." },
    { icon: <GemIcon className="h-7 w-7" />, title: "Premium Quality", text: "Sorted so you get the good stuff." },
    { icon: <BoxIcon className="h-7 w-7" />, title: "Thoughtfully Packed", text: "Resealable pouches in 50, 100 and 250 g." },
    online
      ? { icon: <ShieldIcon className="h-7 w-7" />, title: "Secure Payments", text: "UPI, cards and netbanking via Razorpay." }
      : { icon: <TruckIcon className="h-7 w-7" />, title: "Pan India Delivery", text: "Order on WhatsApp, delivered to your door." },
  ];
  return (
    <section className="bg-cream py-14 sm:py-16">
      <div className="wrap">
        <SectionTitle eyebrow="Why Keshilo" title="Small details, done right" />
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {items.map((i) => (
            <li key={i.title} className="rounded-2xl border border-line bg-white p-5 text-center sm:p-6">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold/50 text-gold-dark">{i.icon}</span>
              <h3 className="mt-3 font-display text-[15px] font-bold text-forest">{i.title}</h3>
              <p className="mt-1 text-[13px] text-muted">{i.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PackSizes() {
  return (
    <section className="wrap py-12 sm:py-16">
      <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-forest-deep p-6 text-cream sm:p-10 md:grid-cols-2">
        <div>
          <p className="eyebrow !text-gold-light">Pack sizes</p>
          <h2 className="mt-3 font-display text-3xl font-bold">50 g · 100 g · 250 g</h2>
          <p className="mt-3 text-cream/75">Try a small pack, keep a regular one at home, or stock up with 250 g. Every size comes in the same resealable Keshilo pouch.</p>
          <Link href="/shop" className="btn-gold mt-6">Shop all packs</Link>
        </div>
        <div className="relative aspect-[440/265] overflow-hidden rounded-2xl bg-cream">
          <Image src="/images/sizes.webp" alt="Keshilo almond pouches in 50 g, 100 g and 250 g sizes (packaging mockup)" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}

export function Stars({ n }: { n: number }) {
  return <span className="inline-flex text-gold" aria-label={`${n} out of 5 stars`}>{[1, 2, 3, 4, 5].map((k) => <StarIcon key={k} filled={k <= n} />)}</span>;
}

export function Reviews({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null;
  return (
    <section className="wrap py-12 sm:py-16">
      <SectionTitle eyebrow="Customer reviews" title="What our customers say" />
      <ul className="grid gap-4 md:grid-cols-3">
        {reviews.slice(0, 6).map((r) => (
          <li key={r.id} className="card p-5">
            <Stars n={r.rating} />
            <p className="mt-3 text-[15px] leading-relaxed text-ink">“{r.body}”</p>
            <p className="mt-3 text-[13px] font-semibold text-forest">{r.name}{r.verified_purchase && <span className="ml-2 font-normal text-gold-dark">· Verified purchase</span>}</p>
            {r.product && <Link href={`/product/${r.product.slug}`} className="text-[12px] text-muted hover:text-forest">{r.product.name}</Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}
