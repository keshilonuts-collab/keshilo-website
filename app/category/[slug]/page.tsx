import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Seo";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/catalog";
import { CATEGORY_INTRO, CATEGORY_META } from "@/lib/categories";
import { CATEGORIES, NUT_CATEGORIES, type Category } from "@/lib/types";
import { ShopClient } from "@/app/shop/ShopClient";

export const revalidate = 60;
export const dynamicParams = false;
export function generateStaticParams() { return CATEGORIES.map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = CATEGORY_META[slug as Category];
  if (!m) return {};
  const nut = (NUT_CATEGORIES as readonly string[]).includes(slug);
  const title = nut ? `${m.label}: 50 g, 100 g & 250 g packs` : `${m.label}: dry fruit ${slug === "gifting" ? "gift boxes" : "combo packs"}`;
  const description = nut
    ? `Buy Keshilo ${m.pack} online in resealable 50 g, 100 g and 250 g pouches. Packed fresh, delivered across India. Order on WhatsApp.`
    : `Keshilo ${m.pack}: premium dry fruit ${slug === "gifting" ? "gift boxes for festivals, weddings and corporate gifting" : "combos at better value"}. Custom boxes on bulk orders. Order on WhatsApp.`;
  return { title, description, alternates: { canonical: `/category/${slug}` }, openGraph: { images: [m.pouch] } };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(CATEGORIES as readonly string[]).includes(slug)) notFound();
  const c = slug as Category;
  const m = CATEGORY_META[c];
  const products = await getProducts();
  return (
    <>
      <section style={{ background: m.color, color: m.text }}>
        <div className="wrap flex items-center gap-5 py-8 sm:py-10">
          <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl shadow-lg sm:h-36 sm:w-28">
            <Image src={m.pouch} alt={`${m.pack} (packaging mockup)`} fill sizes="112px" className="object-cover" priority />
          </div>
          <div>
            <Breadcrumbs items={[{ name: "Shop", href: "/shop" }, { name: m.label, href: `/category/${c}` }]} tone={m.text === "#3A2E18" ? "light" : "dark"} className="mb-2" />
            <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">{CATEGORY_INTRO[c].h1}</h1>
            <p className="mt-1 font-serif text-lg italic opacity-85">{(NUT_CATEGORIES as readonly string[]).includes(c) ? "Available in 50 g · 100 g · 250 g" : c === "gifting" ? "Ready to gift, packed with care" : "More value in every pack"}</p>
          </div>
        </div>
      </section>
      {(c === "gifting" || c === "combos") && (
        <section className="wrap pt-6">
          <Link href="/bulk-order" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-5 py-4 transition hover:bg-gold/15">
            <span><b className="text-forest">Need custom boxes for a wedding, anniversary, party or Diwali?</b><span className="block text-[13px] text-muted">Names, logo, message cards and your own mix — available on bulk orders.</span></span>
            <span className="text-[14px] font-semibold text-gold-dark">Plan custom gifts →</span>
          </Link>
        </section>
      )}
      <section className="wrap pb-10">
        <ShopClient products={products} initialCategory={c} initialQuery="" lockCategory />
      </section>
      <section className="wrap pb-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-forest">About Keshilo {m.label.toLowerCase()}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{CATEGORY_INTRO[c].text}</p>
          <p className="mt-4 text-[14px] text-muted">Questions? See our <Link href="/#faq-title" className="font-semibold text-forest underline">FAQ</Link>, read the <Link href="/policies/shipping" className="font-semibold text-forest underline">shipping policy</Link> or <Link href="/contact" className="font-semibold text-forest underline">contact us</Link>.</p>
        </div>
      </section>
    </>
  );
}
