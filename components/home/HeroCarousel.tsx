"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Banner } from "@/lib/content";
import { ChevronIcon } from "../Icons";

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [i, setI] = useState(0);
  const n = banners.length;
  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => clearInterval(t);
  }, [n]);
  return (
    <section className="relative overflow-hidden bg-forest-deep" aria-roledescription="carousel" aria-label="Featured offers">
      <div className="relative aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/8]">
        {banners.map((b, k) => (
          <div key={b.id} className={`absolute inset-0 transition-opacity duration-700 ${k === i ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={k !== i}>
            <picture>
              {b.image_mobile && <source media="(max-width: 640px)" srcSet={b.image_mobile} />}
              <Image src={b.image_desktop} alt={b.title || "Keshilo Nuts"} fill priority={k === 0} sizes="100vw" className="object-cover" unoptimized={b.image_desktop.startsWith("http")} />
            </picture>
            {(b.title || b.subtitle) && (
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-forest-ink/80 via-forest-ink/20 to-transparent sm:items-center sm:bg-gradient-to-r">
                <div className="wrap pb-10 sm:pb-0">
                  <div className="max-w-lg text-cream">
                    {b.title && <h2 className="font-display text-3xl font-bold leading-tight sm:text-5xl">{b.title}</h2>}
                    {b.subtitle && <p className="mt-3 font-serif text-xl italic text-gold-light sm:text-2xl">{b.subtitle}</p>}
                    {b.cta_label && /^\/(?![\/\\])/.test(b.cta_href) && <Link tabIndex={k === i ? 0 : -1} href={b.cta_href} className="btn-gold mt-6">{b.cta_label}</Link>}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button onClick={() => setI((i - 1 + n) % n)} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 rotate-180 place-items-center rounded-full bg-white/85 text-forest shadow" aria-label="Previous banner"><ChevronIcon /></button>
          <button onClick={() => setI((i + 1) % n)} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-forest shadow" aria-label="Next banner"><ChevronIcon /></button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
            {banners.map((b, k) => <button key={b.id} onClick={() => setI(k)} className={`h-2.5 rounded-full transition-all ${k === i ? "w-7 bg-gold" : "w-2.5 bg-white/70"}`} aria-label={`Banner ${k + 1}`} aria-current={k === i} />)}
          </div>
        </>
      )}
    </section>
  );
}
