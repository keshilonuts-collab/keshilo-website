"use client";
import { usePathname } from "next/navigation";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

type Offline = { on: boolean };

// Pages that stay open while the website is switched off (the owner signs in here).
const ALWAYS_OPEN = /^\/(admin|account)(\/|$)/;

/**
 * Storefront header/footer everywhere except the admin panel and the offline page.
 * The on/off switch itself is enforced on the server (middleware): while the website is off,
 * visitors never receive the shop pages. If the shop renders while off, it is the owner's preview.
 */
export function SiteChrome({ header, footer, demo, offline, children }: { header: React.ReactNode; footer: React.ReactNode; demo: boolean; offline?: Offline; children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin") || path === "/offline") return <>{children}</>;
  // Room for the sticky bottom bar on product & checkout pages (mobile).
  const bar = path.startsWith("/product/") || path === "/checkout";
  return (
    <div className={bar ? "pb-[84px] lg:pb-0" : ""}>
      {/* Only ever seen by the owner: while the shop is off, customers are served the offline page by the server. */}
      {offline?.on && !ALWAYS_OPEN.test(path) && <p className="bg-forest-ink px-4 py-1.5 text-center text-[12px] font-semibold text-gold-light">Preview: the shop is closed to customers, only you can see this. <a href="/api/preview-exit" className="underline">Exit preview</a></p>}
      {demo && <p className="bg-gold-light px-4 py-1.5 text-center text-[12px] font-semibold text-forest-ink">Demo mode: prices shown are samples, not real prices.</p>}
      {header}
      <main id="main" className="min-h-[60vh]">{children}</main>
      {footer}
      <FloatingWhatsApp />
    </div>
  );
}
