import Link from "next/link";
import { instagramUrl, whatsappUrl, type StoreSettings } from "@/lib/config";
import { InstagramIcon, WhatsAppIcon, PhoneIcon } from "./Icons";
import { Logo } from "./Logo";
import { CATEGORY_META } from "@/lib/categories";
import { CATEGORIES } from "@/lib/types";

export function Footer({ s, hasBlog = false }: { s: StoreSettings; hasBlog?: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-14 bg-forest-deep text-cream/80 sm:mt-20">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:gap-10 sm:py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="col-span-2 flex items-center justify-between gap-4 sm:block lg:col-span-1">
          <div>
          <Link href="/" aria-label="Keshilo Nuts home" className="inline-block"><Logo tone="gold" size="lg" /></Link>
          <p className="mt-2 max-w-xs font-serif text-base italic text-gold-light sm:mt-4 sm:text-lg">A taste of nature’s finest.</p>
          </div>
          <div className="flex shrink-0 gap-2 sm:mt-5">
            <a href={instagramUrl(s.instagram)} target="_blank" rel="noopener noreferrer" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold-light" aria-label="Instagram"><InstagramIcon /></a>
            <a href={whatsappUrl(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold-light" aria-label="WhatsApp"><WhatsAppIcon /></a>
          </div>
        </div>
        <div>
          <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Shop</h3>
          <ul className="mt-3 space-y-2 text-[13.5px] sm:mt-4 sm:space-y-2.5 sm:text-[14px]">
            <li><Link href="/shop" className="hover:text-gold-light">Shop All</Link></li>
            {CATEGORIES.map((c) => <li key={c}><Link href={`/category/${c}`} className="hover:text-gold-light">{CATEGORY_META[c].label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Help</h3>
          <ul className="mt-3 space-y-2 text-[13.5px] sm:mt-4 sm:space-y-2.5 sm:text-[14px]">
            <li><Link href="/about" className="hover:text-gold-light">Our Story</Link></li>
            {hasBlog && <li><Link href="/blog" className="hover:text-gold-light">Blog</Link></li>}
            <li><Link href="/bulk-order" className="hover:text-gold-light">Bulk Orders</Link></li>
            <li><Link href="/contact" className="hover:text-gold-light">Contact</Link></li>
            <li><Link href="/track" className="hover:text-gold-light">Track Your Order</Link></li>
          </ul>
        </div>
        <div className="col-span-2 rounded-2xl border border-white/10 p-4 sm:col-span-1 sm:rounded-none sm:border-0 sm:p-0">
          <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Contact</h3>
          <ul className="mt-3 space-y-2 text-[13.5px] sm:mt-4 sm:space-y-2.5 sm:text-[14px]">
            <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-gold-light"><PhoneIcon className="h-4 w-4" />{s.phone}</a></li>
            <li><a href={`mailto:${s.email}`} className="break-all hover:text-gold-light">{s.email}</a></li>
            <li><a href={instagramUrl(s.instagram)} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">@{s.instagram}</a></li>
            {s.address && <li className="text-cream/60">{s.address}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <nav aria-label="Policies" className="wrap flex flex-wrap gap-x-4 gap-y-2 pt-5 text-[12.5px] text-cream/65">
          <Link href="/policies/shipping" className="hover:text-gold-light">Shipping</Link>
          <Link href="/policies/refund" className="hover:text-gold-light">Returns &amp; Refunds</Link>
          <Link href="/policies/cancellation" className="hover:text-gold-light">Cancellation</Link>
          <Link href="/policies/privacy" className="hover:text-gold-light">Privacy</Link>
          <Link href="/policies/terms" className="hover:text-gold-light">Terms</Link>
        </nav>
        <div className="wrap flex flex-col gap-2 pb-24 pt-3 text-[12px] text-cream/55 sm:flex-row sm:items-center sm:justify-between sm:pb-5">
          <p>© {year} {s.legalName || "Keshilo Nuts"}. All rights reserved.</p>
          <p className="flex flex-wrap gap-x-4">
            {s.fssai && <span>FSSAI Lic. No. {s.fssai}</span>}
            {s.gstin && <span>GSTIN {s.gstin}</span>}
          </p>
        </div>
      </div>
    </footer>
  );
}
