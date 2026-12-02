import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@/lib/content";
import { ArrowIcon } from "../Icons";
import { HeroCarousel } from "./HeroCarousel";
import { HeroVideo } from "./HeroVideo";
import { preload } from "react-dom";

const POSTER = "/video/keshilo-tota-poster.webp";

/**
 * Hero: the tota video plays full-bleed behind everything, and the text sits on a frosted glass
 * card on the left. Only a light shade on the left edge keeps the card readable; the rest of the
 * video stays clear. Same layout on phones and desktops.
 */
export function Hero({ banners }: { banners: Banner[] }) {
  if (banners.length) return <HeroCarousel banners={banners} />;
  // The poster is the first big paint on the home page, so fetch it early.
  preload(POSTER, { as: "image", fetchPriority: "high" });
  return (
    <section className="relative isolate overflow-hidden bg-forest-deep" aria-label="Keshilo Nuts">
      {/* Background video. Phones: the video itself, full-bleed. Desktop: a soft blurred copy that fills the band. */}
      <HeroVideo decorative className="absolute inset-0 -z-20 h-full w-full origin-left scale-[1.22] object-cover object-[50%_38%] sm:scale-110 md:origin-center md:scale-110 md:object-center md:blur-2xl md:saturate-[1.1]" />
      {/* Desktop: the whole 9:16 video, not zoomed, with its edges fading into the background (no frame) */}
      <div className="pointer-events-none absolute inset-y-0 right-[4%] -z-10 hidden aspect-[9/16] md:block lg:right-[8%] [mask-image:linear-gradient(to_right,transparent,#000_16%,#000_84%,transparent),linear-gradient(to_bottom,transparent,#000_8%,#000_92%,transparent)] [mask-composite:intersect] [-webkit-mask-composite:source-in]">
        <HeroVideo className="h-full w-full object-cover" />
      </div>
      {/* Light shade on the left only, so the glass card reads; the tota side stays clear */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-deep/70 via-forest-deep/20 to-transparent md:from-forest-deep/60 md:via-forest-deep/25 md:to-forest-deep/10" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-black/25 to-transparent" />

      <div className="wrap flex min-h-[330px] items-center py-6 sm:min-h-[460px] sm:py-10 md:min-h-[600px] md:py-14 lg:min-h-[680px]">
        {/* Frosted glass text card */}
        <div className="w-[54%] max-w-[540px] rounded-[22px] border border-white/15 bg-white/[0.08] p-4 text-cream shadow-[0_20px_60px_-20px_rgba(0,0,0,.6)] backdrop-blur-xl sm:w-[52%] sm:rounded-[28px] sm:p-8 md:w-[44%] md:p-10 lg:p-12">
          <h1>
            <Image src="/brand/logo-3d.webp" alt="Keshilo Nuts" width={720} height={547} priority className="h-auto w-[112px] drop-shadow-[0_8px_24px_rgba(0,0,0,.35)] sm:w-[200px] md:w-[250px] lg:w-[290px]" />
          </h1>
          <p className="mt-2 font-serif text-[16px] italic leading-snug sm:mt-4 sm:text-2xl md:text-3xl">A taste of nature’s finest</p>
          <p className="mt-3 hidden max-w-md text-[15px] leading-relaxed text-cream/85 sm:block">Premium almonds, cashews, raisins, walnuts, dates and pistachios, packed fresh in 50 g, 100 g and 250 g pouches.</p>
          <p className="mt-1.5 text-[11.5px] leading-snug text-cream/80 sm:hidden">6 premium dry fruits · 50 g, 100 g &amp; 250 g</p>
          <div className="mt-4 flex flex-wrap gap-3 sm:mt-7">
            <Link href="/shop" className="btn-gold min-h-[40px] px-4 text-[13.5px] sm:min-h-[48px] sm:px-7 sm:text-[15px]">Shop Now <ArrowIcon className="h-4 w-4" /></Link>
            <Link href="#categories" className="btn hidden border border-white/30 bg-white/5 text-cream backdrop-blur hover:border-gold hover:text-gold-light sm:inline-flex">Explore categories</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
