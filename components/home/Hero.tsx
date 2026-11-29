import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@/lib/content";
import { ArrowIcon } from "../Icons";
import { HeroCarousel } from "./HeroCarousel";
import { HeroVideo } from "./HeroVideo";
import { preload } from "react-dom";

export function Hero({ banners }: { banners: Banner[] }) {
  if (banners.length) return <HeroCarousel banners={banners} />;
  // The video poster is the first big paint on the home page, so fetch it early.
  preload("/video/keshilo-tota-poster.webp", { as: "image", fetchPriority: "high" });
  // Same side-by-side layout as desktop on every screen: text left, video right.
  return (
    <section className="relative overflow-hidden bg-forest-deep" aria-label="Keshilo Nuts">
      <div className="relative mx-auto grid min-h-[360px] max-w-[1600px] grid-cols-[1.1fr_1fr] sm:min-h-[440px] md:min-h-[560px] md:grid-cols-2 lg:min-h-[640px]">
        <div className="relative z-10 flex flex-col justify-center py-8 pl-4 pr-1 text-cream sm:pl-8 md:px-12 lg:px-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(201,162,78,.18),transparent_60%)]" />
          <h1 className="relative">
            <Image src="/brand/logo-3d.webp" alt="Keshilo Nuts" width={720} height={547} priority className="h-auto w-[136px] drop-shadow-[0_8px_24px_rgba(0,0,0,.35)] sm:w-[220px] md:w-[280px] lg:w-[340px]" />
          </h1>
          <p className="relative mt-3 font-serif text-[19px] italic leading-snug text-cream sm:mt-5 sm:text-2xl md:text-3xl">A taste of nature’s finest</p>
          <p className="relative mt-3 hidden max-w-md text-[15px] leading-relaxed text-cream/75 sm:block">Premium almonds, cashews, raisins, walnuts, dates and pistachios, packed fresh in 50 g, 100 g and 250 g pouches.</p>
          <p className="relative mt-2 text-[12px] leading-snug text-cream/70 sm:hidden">6 premium dry fruits · 50 g, 100 g &amp; 250 g</p>
          <div className="relative mt-5 flex flex-wrap gap-3 sm:mt-7">
            <Link href="/shop" className="btn-gold min-h-[42px] px-5 text-[14px] sm:min-h-[48px] sm:px-7 sm:text-[15px]">Shop Now <ArrowIcon className="h-4 w-4" /></Link>
            <Link href="#categories" className="btn hidden border border-cream/40 text-cream hover:border-gold hover:text-gold-light sm:inline-flex">Explore categories</Link>
          </div>
        </div>
        <div className="relative overflow-hidden">
          <HeroVideo className="absolute inset-0 h-full w-full object-cover object-[42%_62%] md:object-[50%_62%]" />
          {/* Short soft fade on the left edge only, so the tota stays fully visible */}
          <div className="absolute inset-y-0 left-0 w-[22%] bg-gradient-to-r from-forest-deep to-transparent md:w-[45%] md:via-forest-deep/20" />
        </div>
      </div>
    </section>
  );
}
