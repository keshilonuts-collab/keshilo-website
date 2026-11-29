"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

/**
 * Signature scroll reveal: a gold-lettered shutter rolls up as the visitor
 * scrolls, revealing the Keshilo range. Purely decorative — Keshilo is an
 * online store. No scroll locking: the section is a little taller than the
 * screen and the inner panel is sticky. Reduced-motion users see it open.
 */
export function Shutter() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--p", "1"); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / (span * 0.8))) : 1;
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} className="shutter relative h-[150vh] bg-forest-ink md:h-[190vh]" aria-label="Keshilo range">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Revealed: the range */}
        <div className="absolute inset-0">
          <Image src="/images/pouches.webp" alt="The six Keshilo Nuts pouches: almonds, cashews, raisins, walnuts, dates and pistachios" fill sizes="100vw" className="shutter-scene object-contain object-top pt-16 md:object-cover md:pt-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-ink via-forest-ink/50 to-forest-ink/30" />
          <div className="shutter-copy absolute inset-x-0 bottom-0 pb-14 text-center text-cream sm:pb-20">
            <p className="eyebrow !text-gold-light">Now open online</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">Six packs. One promise.</h2>
            <p className="mx-auto mt-3 max-w-md px-6 font-serif text-xl italic text-cream/85">Carefully sourced, thoughtfully packed, delivered to your door.</p>
            <Link href="/shop" className="btn-gold mt-6">Step inside the store</Link>
          </div>
        </div>
        {/* The shutter */}
        <div className="shutter-door absolute inset-x-0 top-0 h-full" aria-hidden="true">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(180deg,#1b4a30_0px,#1b4a30_26px,#0f2a1b_26px,#0f2a1b_30px,#24583a_30px,#24583a_32px)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(233,205,130,.14),transparent_65%)]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <Image src="/brand/logo-3d.webp" alt="Keshilo Nuts logo" width={720} height={547} className="h-auto w-56 drop-shadow-[0_10px_30px_rgba(0,0,0,.5)] sm:w-72" />
            <p className="mt-3 font-display text-[11px] uppercase tracking-[0.45em] text-gold-light sm:text-[13px]">Scroll to open</p>
            <span className="h-10 w-px animate-pulse bg-gradient-to-b from-gold to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-b from-[#9c7a2e] via-[#e9cd82] to-[#9c7a2e] shadow-[0_6px_18px_rgba(0,0,0,.45)]" />
        </div>
      </div>
    </section>
  );
}
