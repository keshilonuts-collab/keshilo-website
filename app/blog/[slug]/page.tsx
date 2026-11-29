import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPost } from "@/lib/content";
import Image from "next/image";
import { Breadcrumbs, JsonLd } from "@/components/Seo";
import { abs } from "@/lib/site";

// Shown under every post. Change the name/bio here once the owner wants a personal byline.
const AUTHOR = {
  name: "The Keshilo Nuts team",
  bio: "Keshilo Nuts sells premium almonds, cashews, raisins, walnuts, dates and pistachios in resealable packs. We write about storing dry fruits, gifting ideas and simple recipes.",
};

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getBlogPost((await params).slug);
  return p ? { title: p.title, description: p.excerpt.slice(0, 160), alternates: { canonical: `/blog/${p.slug}` }, openGraph: p.cover_url ? { images: [p.cover_url] } : undefined } : {};
}

/**
 * Body is plain text written in the admin panel. Blank line = new paragraph,
 * a line starting with "## " = sub-heading, "- " = bullet. No HTML is rendered.
 */
function Body({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="prose-k mt-8">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i}>{b.slice(3)}</h2>;
        const lines = b.split("\n");
        if (lines.every((l) => l.startsWith("- "))) return <ul key={i} className="list-disc pl-5">{lines.map((l, k) => <li key={k}>{l.slice(2)}</li>)}</ul>;
        return <p key={i} className="whitespace-pre-line">{b}</p>;
      })}
    </div>
  );
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getBlogPost((await params).slug);
  if (!p) notFound();
  return (
    <article className="wrap max-w-3xl py-10">
      <Breadcrumbs items={[{ name: "Blog", href: "/blog" }, { name: p.title, href: `/blog/${p.slug}` }]} />
      <p className="mt-4 text-[13px] text-muted">{new Date(p.published_at ?? p.created_at).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
      <h1 className="h-display mt-2 text-3xl sm:text-4xl">{p.title}</h1>
      {p.excerpt && <p className="mt-3 font-serif text-xl italic text-gold-dark">{p.excerpt}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {p.cover_url && <img src={p.cover_url} alt={p.title} className="mt-6 w-full rounded-3xl border border-line object-cover" />}
      <Body text={p.body} />
      <aside className="mt-12 flex items-start gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6" aria-label="About the author">
        <Image src="/brand/mark-3d.webp" alt="Keshilo Nuts logo" width={360} height={291} className="h-12 w-auto shrink-0" />
        <div>
          <p className="text-[12px] uppercase tracking-[0.2em] text-muted">Written by</p>
          <p className="font-display text-lg font-bold text-forest">{AUTHOR.name}</p>
          <p className="mt-1 text-[14px] leading-relaxed text-muted">{AUTHOR.bio}</p>
          <Link href="/about" className="mt-2 inline-block text-[14px] font-semibold text-forest underline">Our story</Link>
        </div>
      </aside>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: p.title,
        description: p.excerpt,
        ...(p.cover_url ? { image: [p.cover_url] } : {}),
        datePublished: p.published_at ?? p.created_at,
        dateModified: p.published_at ?? p.created_at,
        mainEntityOfPage: abs(`/blog/${p.slug}`),
        author: { "@type": "Organization", name: AUTHOR.name, url: abs("/about") },
        publisher: { "@type": "Organization", name: "Keshilo Nuts", logo: { "@type": "ImageObject", url: abs("/brand/mark-3d.webp") } },
      }} />
      <div className="mt-8 rounded-2xl bg-cream p-6 text-center">
        <p className="font-display text-lg font-bold text-forest">Hungry now?</p>
        <Link href="/shop" className="btn-primary mt-3">Shop Keshilo</Link>
      </div>
    </article>
  );
}
