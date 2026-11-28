"use client";
import { usePathname } from "next/navigation";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

/** Storefront header/footer everywhere except the admin panel, which has its own layout. */
export function SiteChrome({ header, footer, demo, children }: { header: React.ReactNode; footer: React.ReactNode; demo: boolean; children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return <>{children}</>;
  // Room for the sticky bottom bar on product & checkout pages (mobile).
  const bar = path.startsWith("/product/") || path === "/checkout";
  return (
    <div className={bar ? "pb-[84px] lg:pb-0" : ""}>
      {demo && <p className="bg-gold-light px-4 py-1.5 text-center text-[12px] font-semibold text-forest-ink">Demo mode: prices shown are samples, not real prices.</p>}
      {header}
      <main id="main" className="min-h-[60vh]">{children}</main>
      {footer}
      <FloatingWhatsApp />
    </div>
  );
}
