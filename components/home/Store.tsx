import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/content";
import type { Product } from "@/lib/types";
import { NEEDS, type Need } from "@/lib/types";
import { rupees } from "@/lib/format";
import { Carousel, CarouselItem } from "../Carousel";
import { ProductCard } from "../ProductCard";
import { ArrowIcon, LeafIcon, ShieldIcon, TruckIcon, WhatsAppIcon, BoxIcon } from "../Icons";
import { SectionTitle } from "./Sections";
import { TotaFetch } from "./TotaFetch";

const NEED_IMG: Record<Need, string> = {
  everyday: "/images/mix-bowl.webp",
  gifting: "/images/gifting.webp",
  vrat: "/images/dates.webp",
  baking: "/images/raisins.webp",
};

export function NeedTiles() {
  return (
    <section className="wrap pt-10 sm:pt-14" aria-label="Shop by need">
      <SectionTitle eyebrow="Healthy snacking starts here" title="Shop by need" />
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {(Object.keys(NEEDS) as Need[]).map((n) => (
          <li key={n}>
            <Link href={n === "gifting" ? "/category/gifting" : `/shop?need=${n}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-forest sm:aspect-[5/4]">
              <Image src={NEED_IMG[n]} alt={NEEDS[n]} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-forest-ink/85 via-forest-ink/20 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 sm:p-4">
                <span className="font-display text-[15px] font-bold leading-tight text-cream sm:text-lg">{NEEDS[n]}</span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold text-forest-ink transition group-hover:translate-x-0.5"><ArrowIcon className="h-4 w-4" /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TrustBadges({ fssai, online }: { fssai: string; online: boolean }) {
  const items = [
    { icon: <LeafIcon className="h-6 w-6" />, t: "100% Vegetarian" },
    fssai ? { icon: <ShieldIcon className="h-6 w-6" />, t: "FSSAI Licensed" } : { icon: <BoxIcon className="h-6 w-6" />, t: "Resealable Packs" },
    { icon: <TruckIcon className="h-6 w-6" />, t: "Pan India Delivery" },
    online ? { icon: <ShieldIcon className="h-6 w-6" />, t: "Secure Payments" } : { icon: <WhatsAppIcon className="h-6 w-6" />, t: "WhatsApp Support" },
  ];
  return (
    <section className="wrap pt-8">
      <ul className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-white p-3 sm:grid-cols-4 sm:p-4">
        {items.map((i) => (
          <li key={i.t} className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-center text-[13px] font-semibold text-forest sm:text-[14px]">
            <span className="text-gold-dark">{i.icon}</span>{i.t}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Tota (parrot) mascot promo: gift bag when enabled, otherwise gifting. */
export function TotaPromo({ giftBag }: { giftBag: { enabled: boolean; paise: number; label: string } }) {
  const title = giftBag.enabled ? `Add a ${giftBag.label} at checkout` : "Gifting made easy";
  const sub = giftBag.enabled
    ? `${giftBag.paise ? `Just ${rupees(giftBag.paise)}` : "Free"} — tick the box at checkout and add your personal message.`
    : "Pick a pouch or a combo, add a note, and we’ll pack it to impress.";
  return (
    <section className="wrap pt-10 sm:pt-14">
      <div className="relative isolate grid items-center gap-6 overflow-hidden rounded-3xl p-5 sm:grid-cols-[1fr_auto] sm:gap-10 sm:p-10 lg:p-12">
        {/* Soft, blurred scene behind the glass */}
        <Image src="/video/tota/cashews-end.webp" alt="" aria-hidden fill sizes="(max-width: 640px) 100vw, 1200px" className="-z-20 scale-110 object-cover blur-2xl saturate-[1.2]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-[#FBF4E6]/80 via-[#F1E3C8]/60 to-[#E2CCA3]/50" />
        <span aria-hidden className="pointer-events-none absolute -left-16 -top-20 -z-10 h-72 w-72 rounded-full bg-gold/30 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-24 right-1/3 -z-10 h-72 w-72 rounded-full bg-forest/15 blur-3xl" />

        {/* Glass text card */}
        <div className="relative max-w-xl rounded-[24px] border border-white/60 bg-white/35 p-5 shadow-[0_20px_50px_-25px_rgba(60,40,10,.45)] backdrop-blur-xl sm:p-8">
          <p className="eyebrow">Tota says</p>
          <h2 className="h-display mt-2 text-2xl sm:text-4xl">{title}</h2>
          <p className="mt-3 text-[15px] text-ink/70 sm:text-base">{sub}</p>
          <Link href={giftBag.enabled ? "/shop" : "/category/gifting"} className="btn-primary mt-5">{giftBag.enabled ? "Start shopping" : "Explore gifting"} <ArrowIcon className="h-4 w-4" /></Link>
        </div>
        <TotaFetch />
      </div>
    </section>
  );
}

export function CollectionRail({ title, eyebrow, products, href = "/shop" }: { title: string; eyebrow: string; products: Product[]; href?: string }) {
  if (!products.length) return null;
  return (
    <section className="wrap py-8 sm:py-12">
      <SectionTitle eyebrow={eyebrow} title={title} href={href} link="See all" />
      <Carousel label={title}>
        {products.map((p, i) => <CarouselItem key={p.slug}><ProductCard p={p} priority={i < 2} /></CarouselItem>)}
      </Carousel>
    </section>
  );
}

export function BlogTeaser({ posts }: { posts: BlogPost[] }) {
  if (!posts.length) return null;
  return (
    <section className="wrap py-10 sm:py-14">
      <SectionTitle eyebrow="From the Keshilo blog" title="Good stuff to know" href="/blog" link="All posts" />
      <ul className="grid gap-4 sm:grid-cols-3">
        {posts.slice(0, 3).map((p) => (
          <li key={p.id}>
            <Link href={`/blog/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-card">
              <div className="relative aspect-[16/10] bg-cream">
                {p.cover_url
                  ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.cover_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  : <Image src="/images/lifestyle-bowls.webp" alt="Bowls of Keshilo dry fruits" fill sizes="33vw" className="object-cover" />}
              </div>
              <div className="p-4">
                <p className="text-[12px] text-muted">{new Date(p.published_at ?? p.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
                <h3 className="mt-1 line-clamp-2 font-display text-[16px] font-bold text-forest">{p.title}</h3>
                {p.excerpt && <p className="mt-1 line-clamp-2 text-[14px] text-muted">{p.excerpt}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BulkBand() {
  return (
    <section className="wrap py-10 sm:py-14">
      <div className="relative overflow-hidden rounded-3xl bg-forest-deep p-7 text-cream sm:p-12">
        <div className="relative z-10 max-w-xl">
          <p className="eyebrow !text-gold-light">Gift customisation · bulk orders</p>
          <h2 className="mt-3 font-display text-2xl font-bold sm:text-4xl">Custom gift boxes for weddings, parties &amp; Diwali</h2>
          <p className="mt-3 text-cream/75">Names or your logo on the box, a personal message card and the dry fruits you choose — for weddings, anniversaries, festivals and corporate gifting.</p>
          <ul className="mt-4 flex flex-wrap gap-2 text-[12px] font-semibold">
            {["Weddings & anniversaries", "Diwali & festivals", "Corporate", "Return gifts"].map((t) => <li key={t} className="rounded-full border border-gold/40 px-3 py-1 text-gold-light">{t}</li>)}
          </ul>
          <Link href="/bulk-order" className="btn-gold mt-6">Plan your custom gifts <ArrowIcon className="h-4 w-4" /></Link>
        </div>
        <Image src="/images/gifting-wide.webp" alt="Keshilo dry fruit gift box" width={1200} height={800} className="pointer-events-none absolute -right-10 bottom-0 hidden w-[48%] max-w-[520px] rounded-tl-3xl opacity-95 md:block" />
      </div>
    </section>
  );
}

export function BrandClose() {
  return (
    <section className="wrap pb-4 pt-10">
      <div className="rounded-3xl bg-forest-deep px-6 py-12 text-center">
        <Image src="/brand/logo-3d.webp" alt="Keshilo Nuts" width={720} height={547} className="mx-auto h-auto w-48 sm:w-64" />
        <p className="mt-6 font-display text-2xl font-bold tracking-wide text-cream sm:text-4xl">Goodness in Every Bite</p>
        <p className="mt-2 font-serif text-xl italic text-gold-light sm:text-2xl">A taste of nature’s finest</p>
      </div>
    </section>
  );
}
