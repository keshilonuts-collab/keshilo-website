import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Shutter } from "@/components/home/Shutter";
import { BrandStory, Categories, Reels, Reviews, ShopTheLook } from "@/components/home/Sections";
import { BlogTeaser, BrandClose, BulkBand, CollectionRail, NeedTiles, TotaPromo, TrustBadges } from "@/components/home/Store";
import { Newsletter } from "@/components/home/Newsletter";
import { Faq } from "@/components/Seo";
import { storeFaq } from "@/lib/faq";
import { getProducts } from "@/lib/catalog";
import { getApprovedReviews, getBanners, getBlogPosts, getReels } from "@/lib/content";
import { getSettings, onlinePaymentsLive } from "@/lib/settings";
import { COLLECTIONS } from "@/lib/types";

export const metadata: Metadata = {
  title: { absolute: "Keshilo Nuts | Premium Dry Fruits Online: Almonds, Cashews, Dates & More" },
  alternates: { canonical: "/" },
};

export const revalidate = 60;

export default async function Home() {
  const [products, banners, reels, reviews, posts, settings, online] = await Promise.all([
    getProducts(), getBanners(), getReels(), getApprovedReviews({ limit: 6 }), getBlogPosts(3), getSettings(), onlinePaymentsLive(),
  ]);
  const inCollection = (c: string) => products.filter((p) => p.collections.includes(c));
  const favourites = inCollection("crowd_favourites");
  return (
    <>
      <Hero banners={banners} />
      <TrustBadges fssai={settings.fssai} online={online} />
      <NeedTiles />
      <CollectionRail eyebrow="Loved by our customers" title={COLLECTIONS.crowd_favourites} products={favourites.length ? favourites : products.filter((p) => p.bestseller)} />
      <TotaPromo giftBag={{ enabled: settings.giftBagEnabled, paise: settings.giftBagPaise, label: settings.giftBagLabel }} />
      <CollectionRail eyebrow="Fresh this season" title={COLLECTIONS.season_picks} products={inCollection("season_picks")} />
      <Categories />
      <Shutter />
      <CollectionRail eyebrow="Just in" title={COLLECTIONS.latest_launches} products={inCollection("latest_launches")} />
      <Reels reels={reels} instagram={settings.instagram} />
      <ShopTheLook reels={reels} products={products} />
      <BrandStory />
      <BlogTeaser posts={posts} />
      <Reviews reviews={reviews} />
      <BulkBand />
      <Faq items={storeFaq(settings)} />
      {settings.newsletterEnabled && <Newsletter />}
      <BrandClose />
    </>
  );
}
