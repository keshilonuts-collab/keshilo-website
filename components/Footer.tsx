import Link from "next/link";
import { instagramUrl, whatsappUrl, type StoreSettings } from "@/lib/config";
import { InstagramIcon, WhatsAppIcon, PhoneIcon } from "./Icons";
import { Logo } from "./Logo";
import { CATEGORY_META } from "@/lib/categories";
import { CATEGORIES } from "@/lib/types";

export function Footer({ s }: { s: StoreSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 bg-forest-deep text-cream/80">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo tone="gold" size="lg" />
          <p className="mt-4 max-w-xs font-serif text-lg italic text-gold-light">A taste of nature’s finest.</p>
          <div className="mt-5 flex gap-2">
            <a href={instagramUrl(s.instagram)} target="_blank" rel="noopener noreferrer" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold-light" aria-label="Instagram"><InstagramIcon /></a>
            <a href={whatsappUrl(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold-light" aria-label="WhatsApp"><WhatsAppIcon /></a>
          </div>
        </div>
        <div>
          <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            <li><Link href="/shop" className="hover:text-gold-light">Shop All</Link></li>
            {CATEGORIES.map((c) => <li key={c}><Link href={`/category/${c}`} className="hover:text-gold-light">{CATEGORY_META[c].label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Help</h3>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            <li><Link href="/about" className="hover:text-gold-light">Our Story</Link></li>
            <li><Link href="/blog" className="hover:text-gold-light">Blog</Link></li>
            <li><Link href="/bulk-order" className="hover:text-gold-light">Bulk / Corporate Orders</Link></li>
            <li><Link href="/contact" className="hover:text-gold-light">Contact</Link></li>
            <li><Link href="/track" className="hover:text-gold-light">Track Your Order</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-gold-light">Shipping Policy</Link></li>
            <li><Link href="/policies/refund" className="hover:text-gold-light">Return &amp; Refund Policy</Link></li>
            <li><Link href="/policies/cancellation" className="hover:text-gold-light">Cancellation Policy</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-gold-light">Privacy Policy</Link></li>
            <li><Link href="/policies/terms" className="hover:text-gold-light">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Contact</h3>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-gold-light"><PhoneIcon className="h-4 w-4" />{s.phone}</a></li>
            <li><a href={`mailto:${s.email}`} className="break-all hover:text-gold-light">{s.email}</a></li>
            <li><a href={instagramUrl(s.instagram)} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">@{s.instagram}</a></li>
            {s.address && <li className="text-cream/60">{s.address}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-5 text-[12px] text-cream/55 sm:flex-row sm:items-center sm:justify-between">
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
