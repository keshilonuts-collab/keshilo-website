import type { Metadata } from "next";
import Image from "next/image";
import { BulkForm } from "./BulkForm";
import { Breadcrumbs, Faq } from "@/components/Seo";
import { bulkFaq } from "@/lib/faq";
import { BagIcon, BoxIcon, GemIcon, HeartIcon, LeafIcon, StarIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Custom gift boxes for weddings, anniversaries, Diwali & corporate gifting",
  description: "Personalised dry fruit gift boxes from Keshilo Nuts for weddings, anniversaries, parties, Diwali and festivals, corporate and return gifts. Bulk orders only — send an enquiry for a quote.",
  alternates: { canonical: "/bulk-order" },
};

// Owner: edit these lists to match what you actually offer.
const OCCASIONS = [
  { t: "Weddings & anniversaries", d: "Shagun boxes, mehendi & haldi favours, guest hampers and anniversary gifts", icon: <GemIcon className="h-5 w-5" /> },
  { t: "Diwali & festivals", d: "Diwali, Raksha Bandhan, Holi, Eid, Christmas and New Year gifting", icon: <StarIcon className="h-5 w-5" /> },
  { t: "Corporate gifting", d: "Employee and client gifts with your company name or logo", icon: <BoxIcon className="h-5 w-5" /> },
  { t: "Parties & birthdays", d: "Return gifts for birthdays, kitty parties and get-togethers", icon: <BagIcon className="h-5 w-5" /> },
  { t: "Griha pravesh & poojas", d: "Prasad-style dry fruit packs for ceremonies at home", icon: <LeafIcon className="h-5 w-5" /> },
  { t: "Baby showers & naming", d: "Sweet little favours for godh bharai and naamkaran", icon: <HeartIcon className="h-5 w-5" /> },
];

const OPTIONS = [
  { t: "Names, date or logo on the box", d: "A printed sleeve or sticker with your names, event date or company logo" },
  { t: "Personal message card", d: "Your own message printed on a Keshilo card inside every box" },
  { t: "Choose the dry fruits", d: "Mix and match almonds, cashews, raisins, walnuts, dates and pistachios" },
  { t: "Box size & pack weight", d: "From small favour packs to premium hampers — 50 g, 100 g or 250 g pouches" },
  { t: "Ribbon & colour theme", d: "Match your wedding or festive colours" },
  { t: "Delivery to one address or many", d: "Bulk delivery to your venue or office" },
];

const STEPS = [
  ["Tell us the occasion", "Fill the form with your quantity, budget and date."],
  ["Get options & a quote", "We share box options, a mock-up and the price on WhatsApp."],
  ["We pack & deliver", "Your custom boxes are packed with care and delivered on time."],
];

export default function BulkOrder() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest-deep text-cream">
        <Image src="/images/gifting-wide.webp" alt="Keshilo dry fruit gift box with ribbon" fill priority sizes="100vw" className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/85 to-forest-deep/30" />
        <div className="wrap relative py-14 sm:py-20">
          <Breadcrumbs items={[{ name: "Bulk & custom gifting", href: "/bulk-order" }]} tone="dark" className="mb-6" />
          <p className="eyebrow !text-gold-light">Bulk orders only</p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-5xl">Custom gift boxes for weddings, parties &amp; Diwali</h1>
          <p className="mt-4 max-w-xl text-cream/80">Personalise Keshilo dry fruit boxes with names, your logo, a message card and the mix you like. Customisation is available on bulk orders.</p>
          <a href="#enquiry" className="btn-gold mt-7">Get a quote</a>
        </div>
      </section>

      <section className="wrap py-12 sm:py-16">
        <p className="eyebrow">Occasions</p>
        <h2 className="h-display mt-2 text-2xl sm:text-3xl">Made for your celebration</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {OCCASIONS.map((o) => (
            <li key={o.t} className="rounded-2xl border border-line bg-white p-4 transition hover:border-gold/60 hover:shadow-card sm:p-5">
              <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-gold/15 text-gold-dark">{o.icon}</span>
              <h3 className="font-display text-[15px] font-bold text-forest sm:text-base">{o.t}</h3>
              <p className="mt-1 text-[13px] text-muted sm:text-[14px]">{o.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-cream py-12 sm:py-16">
        <div className="wrap grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">Gift customisation</p>
            <h2 className="h-display mt-2 text-2xl sm:text-3xl">Make every box yours</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {OPTIONS.map((o) => (
                <li key={o.t} className="flex gap-3 rounded-2xl bg-white p-4">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold/20 text-[13px] text-gold-dark">✦</span>
                  <span><b className="block text-[14px] text-forest">{o.t}</b><span className="text-[13px] text-muted">{o.d}</span></span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13px] text-muted">Customisation is only for bulk orders. Minimum quantity, price and timeline depend on the box and are shared in your quote.</p>
          </div>
          <Image src="/images/combos-wide.webp" alt="Keshilo gift and combo boxes (packaging mockup)" width={1200} height={800} className="h-auto w-full rounded-3xl border border-line shadow-card" />
        </div>
      </section>

      <section className="wrap py-12 sm:py-16">
        <p className="eyebrow">How it works</p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="card p-5">
              <span className="font-display text-3xl font-bold text-gold">0{i + 1}</span>
              <h3 className="mt-2 font-display font-bold text-forest">{t}</h3>
              <p className="mt-1 text-[14px] text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="enquiry" className="wrap scroll-mt-28 pb-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <Image src="/brand/tota.webp" alt="Tota, the Keshilo parrot" width={425} height={720} className="h-40 w-auto" />
            <h2 className="h-display mt-3 text-2xl sm:text-3xl">Send a bulk enquiry</h2>
            <p className="mt-2 text-muted">Tell us a little about your event. The more details you share, the faster we can send options. Plan early for weddings and Diwali — those weeks fill up fast.</p>
          </div>
          <BulkForm />
        </div>
      </section>
      <Faq items={bulkFaq()} title="Bulk & custom gifting: questions" eyebrow="Before you order" />
    </>
  );
}
