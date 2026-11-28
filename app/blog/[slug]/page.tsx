import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPost } from "@/lib/content";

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
      <Link href="/blog" className="text-[14px] text-muted hover:text-forest">← Blog</Link>
      <p className="mt-4 text-[13px] text-muted">{new Date(p.published_at ?? p.created_at).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
      <h1 className="h-display mt-2 text-3xl sm:text-4xl">{p.title}</h1>
      {p.excerpt && <p className="mt-3 font-serif text-xl italic text-gold-dark">{p.excerpt}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {p.cover_url && <img src={p.cover_url} alt="" className="mt-6 w-full rounded-3xl border border-line object-cover" />}
      <Body text={p.body} />
      <div className="mt-12 rounded-2xl bg-cream p-6 text-center">
        <p className="font-display text-lg font-bold text-forest">Hungry now?</p>
        <Link href="/shop" className="btn-primary mt-3">Shop Keshilo</Link>
      </div>
    </article>
  );
}
