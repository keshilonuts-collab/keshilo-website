import type { Metadata } from "next";
import Image from "next/image";
import { BulkForm } from "./BulkForm";

export const metadata: Metadata = { title: "Bulk & corporate orders", description: "Dry fruit gifting for corporate events, weddings and festivals. Send Keshilo Nuts a bulk enquiry.", alternates: { canonical: "/bulk-order" } };

export default function BulkOrder() {
  return (
    <section className="wrap py-10">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div>
          <p className="eyebrow">Bulk &amp; corporate orders</p>
          <h1 className="h-display mt-3 text-3xl sm:text-4xl">Gifting at scale, done with care</h1>
          <p className="mt-4 text-muted">Diwali hampers for your team, return gifts for a wedding, or client gifting — tell us what you need and we’ll come back with options and a quote.</p>
          <ul className="mt-6 space-y-3 text-[15px]">
            <li className="flex gap-3"><span className="text-gold-dark">✦</span>Pouches in 50 g, 100 g and 250 g</li>
            <li className="flex gap-3"><span className="text-gold-dark">✦</span>Mix-and-match across our six dry fruits</li>
            <li className="flex gap-3"><span className="text-gold-dark">✦</span>Gift notes on request</li>
          </ul>
          <Image src="/images/pouches.webp" alt="The six Keshilo Nuts pouches (packaging mockup)" width={1196} height={725} className="mt-8 h-auto w-full rounded-3xl border border-line" />
        </div>
        <BulkForm />
      </div>
    </section>
  );
}
