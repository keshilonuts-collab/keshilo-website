import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getBlogPosts } from "@/lib/content";
import { Breadcrumbs } from "@/components/Seo";

export const metadata: Metadata = { title: "Blog", description: "Gift guides, recipes and good stuff to know from Keshilo Nuts.", alternates: { canonical: "/blog" } };
export const revalidate = 300;

export default async function Blog() {
  const posts = await getBlogPosts(60);
  return (
    <section className="wrap py-10">
      <Breadcrumbs className="mb-4" items={[{ name: "Blog", href: "/blog" }]} />
      <p className="eyebrow">Keshilo blog</p>
      <h1 className="h-display mt-3 text-3xl sm:text-4xl">Good stuff to know</h1>
      {posts.length ? (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/blog/${p.slug}`} className="group block h-full overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-card">
                <div className="relative aspect-[16/10] bg-cream">
                  {p.cover_url
                    ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.cover_url} alt={p.title} loading="lazy" className="h-full w-full object-cover" />
                    : <Image src="/images/lifestyle-bowls.webp" alt="Bowls of Keshilo dry fruits" fill sizes="33vw" className="object-cover" />}
                </div>
                <div className="p-5">
                  <p className="text-[12px] text-muted">{new Date(p.published_at ?? p.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
                  <h2 className="mt-1 font-display text-lg font-bold text-forest">{p.title}</h2>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-[14px] text-muted">{p.excerpt}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card mt-8 p-10 text-center"><p className="font-serif text-2xl italic text-forest">New posts are on the way</p></div>
      )}
    </section>
  );
}
