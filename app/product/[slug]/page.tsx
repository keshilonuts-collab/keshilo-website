import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/catalog";
import { CATEGORY_LABEL } from "@/lib/categories";
import { getApprovedReviews } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { currentUser } from "@/lib/supabase/server";
import { STORE } from "@/lib/config";
import { ProductCard } from "@/components/ProductCard";
import { Stars } from "@/components/home/Sections";
import { Breadcrumbs } from "@/components/Seo";
import { abs } from "@/lib/site";
import { BuyBox } from "./BuyBox";
import { Gallery } from "./Gallery";
import { ReviewForm } from "./ReviewForm";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  return { title: p.name, description: `${p.short} ${p.description}`.slice(0, 160), alternates: { canonical: `/product/${p.slug}` }, openGraph: { images: [p.image] } };
}

function Info({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-forest">{title}<span className="text-xl text-gold transition group-open:rotate-45">+</span></summary>
      <div className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-muted">{children}</div>
    </details>
  );
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const [all, settings, reviews, user] = await Promise.all([
    getProducts(), getSettings(), product.id ? getApprovedReviews({ productId: product.id, limit: 20 }) : Promise.resolve([]), currentUser(),
  ]);
  const related = all.filter((p) => p.slug !== slug).slice(0, 4);
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const priced = product.variants.filter((v) => v.pricePaise !== null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((src) => (src.startsWith("/") ? abs(src) : src)),
    url: abs(`/product/${product.slug}`),
    sku: product.variants[0]?.sku,
    category: CATEGORY_LABEL[product.category],
    description: product.description,
    brand: { "@type": "Brand", name: STORE.name },
    ...(priced.length ? {
      offers: priced.map((v) => ({
        "@type": "Offer", sku: v.sku, url: abs(`/product/${product.slug}`), itemCondition: "https://schema.org/NewCondition", name: `${product.name} ${v.label}`, priceCurrency: "INR", price: ((v.pricePaise as number) / 100).toFixed(2),
        availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      })),
    } : {}),
    ...(reviews.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: reviews.length } } : {}),
  };

  return (
    <>
      <section className="wrap pb-6 pt-6 sm:py-8">
        <Breadcrumbs className="mb-5" items={[{ name: CATEGORY_LABEL[product.category], href: `/category/${product.category}` }, { name: product.name, href: `/product/${product.slug}` }]} />
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
          <Gallery images={product.images} name={product.name} slug={product.slug} />
          <div>
            <p className="eyebrow">{CATEGORY_LABEL[product.category]}</p>
            <h1 className="h-display mt-3 text-3xl sm:text-4xl">{product.name}</h1>
            {reviews.length > 0 && <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-[13px] text-muted"><Stars n={Math.round(avg)} />{avg.toFixed(1)} · {reviews.length} review{reviews.length > 1 ? "s" : ""}</a>}
            <p className="mt-2 font-serif text-xl italic text-gold-dark">{product.short}</p>
            <BuyBox product={product} whatsapp={settings.whatsapp} />
            <div className="mt-8 divide-y divide-line border-y border-line">
              <Info title="About this product" open>{product.description}</Info>
              {product.ingredients && <Info title="Ingredients">{product.ingredients}</Info>}
              {product.nutrition && <Info title="Nutrition information">{product.nutrition}</Info>}
              {product.allergens && <Info title="Allergen information">{product.allergens}</Info>}
              {product.storageInfo && <Info title="Storage">{product.storageInfo}</Info>}
              <Info title="Delivery & returns">
                {settings.freeShippingAbovePaise > 0 ? `Free delivery on orders above ₹${settings.freeShippingAbovePaise / 100}. ` : ""}
                See our <Link href="/policies/shipping" className="underline">shipping</Link> and <Link href="/policies/refund" className="underline">refund</Link> policies.
              </Info>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" className="wrap scroll-mt-28 py-10">
        <h2 className="h-display text-2xl">Customer reviews</h2>
        {reviews.length ? (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <li key={r.id} className="card p-5">
                <Stars n={r.rating} />
                <p className="mt-2 text-[15px] leading-relaxed">{r.body}</p>
                <p className="mt-2 text-[13px] font-semibold text-forest">{r.name}{r.verified_purchase && <span className="ml-2 font-normal text-gold-dark">· Verified purchase</span>}</p>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-muted">No reviews yet.</p>}
        {product.id && <ReviewForm productId={product.id} slug={product.slug} signedIn={Boolean(user)} />}
      </section>

      {related.length > 0 && (
        <section className="wrap py-10">
          <h2 className="h-display mb-6 text-2xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">{related.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
