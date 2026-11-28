import { Hero } from "@/components/home/Hero";
import { Shutter } from "@/components/home/Shutter";
import { BrandStory, Categories, PackSizes, ProductGrid, ProductRail, Reels, Reviews, ShopTheLook, WhyKeshilo } from "@/components/home/Sections";
import { Newsletter } from "@/components/home/Newsletter";
import { getProducts } from "@/lib/catalog";
import { getApprovedReviews, getBanners, getReels } from "@/lib/content";
import { getSettings, onlinePaymentsLive } from "@/lib/settings";

export const revalidate = 60;

export default async function Home() {
  const [products, banners, reels, reviews, settings, online] = await Promise.all([
    getProducts(), getBanners(), getReels(), getApprovedReviews({ limit: 6 }), getSettings(), onlinePaymentsLive(),
  ]);
  const featured = products.filter((p) => p.featured);
  const bestsellers = products.filter((p) => p.bestseller);
  return (
    <>
      <Hero banners={banners} />
      <Categories />
      <Shutter />
      <ProductGrid eyebrow="Featured" title="Featured Products" products={featured.length ? featured : products} href="/shop" />
      <ProductRail eyebrow="Most loved" title="Bestsellers" products={bestsellers} />
      <Reels reels={reels} instagram={settings.instagram} />
      <ShopTheLook reels={reels} products={products} />
      <BrandStory />
      <WhyKeshilo online={online} />
      <PackSizes />
      <Reviews reviews={reviews} />
      {settings.newsletterEnabled && <Newsletter />}
    </>
  );
}
