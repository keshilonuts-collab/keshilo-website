import { getBlogPosts } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/Seo";
import { instagramUrl } from "@/lib/config";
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

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${STORE.name} | Premium Dry Fruits`, template: `%s | ${STORE.name}` },
  description: "Buy premium almonds, cashews, raisins, walnuts, dates and pistachios online from Keshilo Nuts. Fresh 50 g, 100 g and 250 g resealable packs, delivered across India. Order on WhatsApp.",
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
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
        <JsonLd data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "OnlineStore", "@id": `${SITE_URL}/#store`, name: STORE.name, url: SITE_URL,
              logo: `${SITE_URL}/brand/logo-3d.webp`, image: `${SITE_URL}/images/pouches.webp`,
              description: "Premium almonds, cashews, raisins, walnuts, dates and pistachios in 50 g, 100 g and 250 g resealable packs, delivered across India.",
              ...(settings.instagram ? { sameAs: [instagramUrl(settings.instagram)] } : {}),
              ...(settings.email ? { email: settings.email } : {}),
              ...(settings.phone ? { telephone: settings.phone.replace(/\s/g, ""), contactPoint: { "@type": "ContactPoint", telephone: settings.phone.replace(/\s/g, ""), contactType: "customer service", areaServed: "IN", availableLanguage: ["en", "hi"] } } : {}),
              areaServed: "IN",
            },
            {
              "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: STORE.name, url: SITE_URL, inLanguage: "en-IN", publisher: { "@id": `${SITE_URL}/#store` },
              potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" },
            },
          ],
        }} />
        <CartProvider catalog={lite} shop={shop}>
          <SiteChrome
            header={<Header online={online} s={settings} hasBlog={hasBlog} />}
            footer={<Footer s={settings} hasBlog={hasBlog} />}
            demo={shop.demo}
            offline={{ on: !settings.siteLive, image: settings.offlineImage, message: settings.offlineMessage, whatsapp: settings.whatsapp, instagram: settings.instagram }}
          >
            {children}
          </SiteChrome>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
