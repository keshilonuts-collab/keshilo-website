import Link from "next/link";
import { abs } from "@/lib/site";

/** Renders schema.org structured data. `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export type Crumb = { name: string; href: string };

/** Visible breadcrumb trail plus BreadcrumbList structured data. The last crumb is the current page. */
export function Breadcrumbs({ items, className = "", tone = "light" }: { items: Crumb[]; className?: string; tone?: "light" | "dark" }) {
  const trail = [{ name: "Home", href: "/" }, ...items];
  const muted = tone === "dark" ? "text-cream/60" : "text-muted";
  const strong = tone === "dark" ? "text-cream" : "text-ink";
  const hover = tone === "dark" ? "hover:text-gold-light" : "hover:text-forest";
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-[13px] ${muted} ${className}`}>
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {trail.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {i < trail.length - 1
                ? <Link href={c.href} className={hover}>{c.name}</Link>
                : <span aria-current="page" className={strong}>{c.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.href) })),
      }} />
    </>
  );
}

export type QA = { q: string; a: string };

/** Visible FAQ (native accordion, works without JavaScript) plus FAQPage structured data. */
export function Faq({ items, title = "Frequently asked questions", eyebrow = "Good to know", className = "" }: { items: QA[]; title?: string; eyebrow?: string; className?: string }) {
  return (
    <section className={`wrap py-10 sm:py-14 ${className}`} aria-labelledby="faq-title">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id="faq-title" className="h-display mt-2 text-2xl sm:text-3xl">{title}</h2>
        <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white px-5 sm:px-7">
          {items.map((f, i) => (
            <details key={f.q} className="group py-4" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-forest sm:text-base">
                {f.q}<span className="shrink-0 text-xl text-gold transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }} />
    </section>
  );
}
