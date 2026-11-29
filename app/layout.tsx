import { getBlogPosts } from "@/lib/content";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { demoMode, getProducts } from "@/lib/catalog";
import { STORE } from "@/lib/config";
import { getSettings, onlinePaymentsLive } from "@/lib/settings";
import { SiteChrome } from "@/components/SiteChrome";

const cinzel = localFont({
  src: [
    { path: "./fonts/cinzel-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/cinzel-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-cinzel",
  display: "swap",
});
const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});
const dm = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/dm-sans-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/dm-sans-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/dm-sans-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-dm",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${STORE.name} | Premium Dry Fruits`, template: `%s | ${STORE.name}` },
  description: "Keshilo Nuts: premium almonds, cashews, raisins, walnuts, dates and pistachios in 50 g, 100 g and 250 g packs. A taste of nature’s finest.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: STORE.name, locale: "en_IN", images: [{ url: "/images/pouches.webp", width: 1196, height: 725 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0F2A1B", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [products, settings, online, posts] = await Promise.all([getProducts(), getSettings(), onlinePaymentsLive(), getBlogPosts(1)]);
  const hasBlog = posts.length > 0; // hide Blog links until the first post is published
  const lite = products.flatMap((p) =>
    p.variants.filter((v) => v.active).map((v) => ({ sku: v.sku, slug: p.slug, name: p.name, label: v.label, image: p.image, pricePaise: v.pricePaise, stock: v.stock })),
  );
  const shop = {
    whatsapp: settings.whatsapp, shippingFeePaise: settings.shippingFeePaise, freeShippingAbovePaise: settings.freeShippingAbovePaise, online, demo: demoMode(),
    giftBag: { enabled: settings.giftBagEnabled, paise: settings.giftBagPaise, label: settings.giftBagLabel },
  };
  return (
    <html lang="en" className={`${cinzel.variable} ${cormorant.variable} ${dm.variable}`}>
      <body>
        <CartProvider catalog={lite} shop={shop}>
          <SiteChrome
            header={<Header online={online} s={settings} hasBlog={hasBlog} />}
            footer={<Footer s={settings} hasBlog={hasBlog} />}
            demo={shop.demo}
          >
            {children}
          </SiteChrome>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
