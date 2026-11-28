import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@/lib/content";
import { ArrowIcon } from "../Icons";
import { HeroCarousel } from "./HeroCarousel";
import { HeroVideo } from "./HeroVideo";

export function Hero({ banners }: { banners: Banner[] }) {
  if (banners.length) return <HeroCarousel banners={banners} />;
  return (
    <section className="relative overflow-hidden bg-forest-deep" aria-label="Keshilo Nuts">
      <div className="relative mx-auto grid max-w-[1600px] md:min-h-[560px] md:grid-cols-2 lg:min-h-[640px]">
        <div className="relative z-10 order-2 flex flex-col justify-center px-6 py-10 text-cream md:order-1 md:px-12 lg:px-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(201,162,78,.18),transparent_60%)]" />
          <h1 className="relative">
            <Image src="/brand/logo-3d.webp" alt="Keshilo Nuts" width={720} height={547} priority className="h-auto w-[220px] drop-shadow-[0_8px_24px_rgba(0,0,0,.35)] sm:w-[280px] lg:w-[340px]" />
          </h1>
          <p className="relative mt-5 font-serif text-2xl italic text-cream sm:text-3xl">A taste of nature’s finest</p>
          <p className="relative mt-3 max-w-md text-[15px] leading-relaxed text-cream/75">Premium almonds, cashews, raisins, walnuts, dates and pistachios, packed fresh in 50 g, 100 g and 250 g pouches.</p>
          <div className="relative mt-7 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-gold">Shop Now <ArrowIcon className="h-4 w-4" /></Link>
            <Link href="#categories" className="btn border border-cream/40 text-cream hover:border-gold hover:text-gold-light">Explore categories</Link>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/5] overflow-hidden sm:aspect-[16/11] md:order-2 md:aspect-auto">
          <HeroVideo className="absolute inset-0 h-full w-full object-cover object-[50%_62%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-transparent to-transparent md:bg-gradient-to-r md:from-forest-deep md:via-transparent" />
        </div>
      </div>
    </section>
  );
}
