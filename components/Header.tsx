import Link from "next/link";
import type { StoreSettings } from "@/lib/config";
import { CATEGORY_META } from "@/lib/categories";
import { CATEGORIES } from "@/lib/types";
import { rupees } from "@/lib/format";
import { HeaderActions, HeaderSearch, MobileNav } from "./HeaderClient";
import { Logo } from "./Logo";

/** Category order in the nav: gifting & combos first, then the six nuts, then bulk orders. */
export const NAV_CATS = ["gifting", "combos", ...CATEGORIES.filter((c) => c !== "gifting" && c !== "combos")] as const;

export function Header({ online, s, hasBlog = false }: { online: boolean; s: StoreSettings; hasBlog?: boolean }) {
  // Only true, current claims go in the strip.
  const claims = [
    s.announcement,
    "Pan India delivery",
    s.freeShippingAbovePaise > 0 ? `Free delivery above ${rupees(s.freeShippingAbovePaise)}` : "",
    s.fssai ? "FSSAI licensed" : "",
    online ? "Secure online payments" : "Easy ordering on WhatsApp",
  ].filter(Boolean);
  return (
    <>
      <div className="overflow-hidden bg-[#0A1F13] text-[12px] font-medium text-cream/90">
        <div className="marquee flex w-max gap-10 whitespace-nowrap py-2" aria-label="Store highlights">
          {[...claims, ...claims].map((c, i) => (
            <span key={i} className="flex items-center gap-10" aria-hidden={i >= claims.length}>{c}<span className="text-gold">✦</span></span>
          ))}
        </div>
      </div>

      {/* Only the logo/search/cart bar stays on screen while scrolling */}
      <header className="sticky top-0 z-40 bg-forest-deep shadow-[0_2px_10px_rgba(0,0,0,.18)]">
        <div className="wrap flex h-16 items-center gap-3 md:h-[76px] md:gap-6">
          <MobileNav hasBlog={hasBlog} />
          <Link href="/" aria-label="Keshilo Nuts home" className="shrink-0">
            <span className="md:hidden"><Logo size="sm" /></span>
            <span className="hidden md:inline"><Logo /></span>
          </Link>
          <div className="hidden flex-1 md:block"><HeaderSearch /></div>
          <HeaderActions />
        </div>
      </header>

      <nav aria-label="Categories" className="border-y border-line bg-white">
        <ul className="wrap no-scrollbar flex gap-1 overflow-x-auto py-1.5 text-[13px] font-semibold text-forest md:justify-center md:gap-2">
          <li><Link href="/shop" className="block whitespace-nowrap rounded-full px-3.5 py-2 hover:bg-cream-deep">All</Link></li>
          {NAV_CATS.map((c) => (
            <li key={c}><Link href={`/category/${c}`} className="block whitespace-nowrap rounded-full px-3.5 py-2 hover:bg-cream-deep">{CATEGORY_META[c].label}</Link></li>
          ))}
          <li><Link href="/bulk-order" className="block whitespace-nowrap rounded-full bg-gold/15 px-3.5 py-2 text-gold-dark hover:bg-gold/25">Bulk & Custom Gifting</Link></li>
        </ul>
      </nav>
    </>
  );
}
