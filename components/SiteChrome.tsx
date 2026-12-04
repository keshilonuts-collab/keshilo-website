"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PREVIEW_COOKIE } from "@/lib/config";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { OfflineScreen } from "./OfflineScreen";

type Offline = { on: boolean; image: string; message: string; whatsapp: string; instagram: string };

// Pages that keep working while the website is switched off (so the owner can sign in and switch it back).
const ALWAYS_OPEN = /^\/(admin|account)(\/|$)/;

/** Storefront header/footer everywhere except the admin panel, which has its own layout. */
export function SiteChrome({ header, footer, demo, offline, children }: { header: React.ReactNode; footer: React.ReactNode; demo: boolean; offline?: Offline; children: React.ReactNode }) {
  const path = usePathname();
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    try { setPreview(document.cookie.split("; ").some((c) => c === `${PREVIEW_COOKIE}=1`)); } catch { /* cookies blocked */ }
  }, []);
  if (path.startsWith("/admin")) return <>{children}</>;
  if (offline?.on && !ALWAYS_OPEN.test(path) && !preview) {
    return <OfflineScreen image={offline.image} message={offline.message} whatsapp={offline.whatsapp} instagram={offline.instagram} />;
  }
  // Room for the sticky bottom bar on product & checkout pages (mobile).
  const bar = path.startsWith("/product/") || path === "/checkout";
  return (
    <div className={bar ? "pb-[84px] lg:pb-0" : ""}>
      {offline?.on && <p className="bg-red-700 px-4 py-1.5 text-center text-[12px] font-semibold text-white">Website is OFF for visitors. You are previewing it. <a href="/admin/settings" className="underline">Switch it on</a></p>}
      {demo && <p className="bg-gold-light px-4 py-1.5 text-center text-[12px] font-semibold text-forest-ink">Demo mode: prices shown are samples, not real prices.</p>}
      {header}
      <main id="main" className="min-h-[60vh]">{children}</main>
      {footer}
      <FloatingWhatsApp />
    </div>
  );
}
