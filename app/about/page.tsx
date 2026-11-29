import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Seo";

export const metadata: Metadata = { title: "About us", description: "The story behind Keshilo Nuts: premium almonds, cashews, raisins, walnuts, dates and pistachios, packed fresh in resealable pouches.", alternates: { canonical: "/about" } };

// Owner to review: keep only statements that describe how Keshilo actually works.
const STEPS = [
  ["Choose", "We keep a small range — six dry fruits — so each one gets proper attention."],
  ["Pack", "Every variety comes in a resealable Keshilo pouch in 50 g, 100 g and 250 g."],
  ["Deliver", "Orders are packed with care and sent to your door, with tracking once shipped."],
];

export default function AboutPage() {
  return (
    <section className="wrap py-12">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <Breadcrumbs className="mb-4" items={[{ name: "Our story", href: "/about" }]} />
          <p className="eyebrow">Our story</p>
          <h1 className="h-display mt-3 text-4xl">A taste of <span className="font-serif font-semibold italic text-gold-dark">nature’s finest</span></h1>
          <p className="mt-5 text-[16px] leading-relaxed text-muted">Keshilo Nuts was started to make premium dry fruits easy to buy and easy to trust — good enough to keep at home and nice enough to gift.</p>
          <p className="mt-3 text-[16px] leading-relaxed text-muted">We focus on a small range: almonds, cashews, raisins, walnuts, dates and pistachios.</p>
        </div>
        <Image src="/images/lifestyle-bowls.webp" alt="Bowls of dry fruits on a wooden table" width={1000} height={1000} className="h-auto w-full rounded-3xl border border-line shadow-card" />
      </div>
      <h2 className="h-display mt-16 text-2xl">How we work</h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="card p-5">
            <span className="font-display text-3xl font-bold text-gold">0{i + 1}</span>
            <h3 className="mt-2 font-display font-bold text-forest">{t}</h3>
            <p className="mt-1 text-[14px] text-muted">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 text-center"><Link href="/shop" className="btn-primary">Shop the range</Link></div>
    </section>
  );
}
