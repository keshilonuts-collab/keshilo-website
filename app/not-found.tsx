import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { whatsappUrl } from "@/lib/config";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist. Find premium dry fruits in the Keshilo Nuts shop.",
  robots: { index: false },
};

export default async function NotFound() {
  const s = await getSettings();
  return (
    <section className="wrap grid items-center gap-8 py-14 sm:py-20 md:grid-cols-[1fr_1.1fr]">
      <div className="relative mx-auto w-full max-w-[170px] sm:max-w-[240px] md:order-2 md:max-w-[340px]">
        <div className="absolute inset-6 rounded-full bg-gold/15 blur-2xl" />
        <Image src="/brand/tota.webp" alt="Tota, the Keshilo parrot" width={600} height={600} className="relative h-auto w-full" priority />
      </div>
      <div className="text-center md:text-left">
        <p className="font-display text-6xl font-bold text-gold sm:text-7xl">404</p>
        <h1 className="h-display mt-3 text-2xl sm:text-3xl">Tota couldn’t find this page</h1>
        <p className="mx-auto mt-3 max-w-md text-muted md:mx-0">The link may be old or mistyped. Everything else is right where you left it.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
          <Link href="/" className="btn-primary">Go to home</Link>
          <Link href="/shop" className="btn-outline">Shop dry fruits</Link>
          <a href={whatsappUrl(s.whatsapp, "Hi Keshilo Nuts! I need help finding something.")} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white">Ask on WhatsApp</a>
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[14px] font-semibold text-forest md:justify-start">
          <li><Link href="/category/almonds" className="hover:text-gold-dark">Almonds</Link></li>
          <li><Link href="/category/cashews" className="hover:text-gold-dark">Cashews</Link></li>
          <li><Link href="/category/gifting" className="hover:text-gold-dark">Gifting</Link></li>
          <li><Link href="/bulk-order" className="hover:text-gold-dark">Bulk orders</Link></li>
          <li><Link href="/track" className="hover:text-gold-dark">Track order</Link></li>
        </ul>
      </div>
    </section>
  );
}
