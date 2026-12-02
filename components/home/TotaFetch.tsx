"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const PACKS = [
  { key: "almonds", label: "Premium Almonds", slug: "premium-almonds" },
  { key: "walnuts", label: "Premium Walnuts", slug: "premium-walnuts" },
  { key: "cashews", label: "Premium Cashews", slug: "premium-cashews" },
  { key: "dates", label: "Premium Dates", slug: "premium-dates" },
] as const;

/**
 * Tap the tota: it flies off and comes back with the next Keshilo pack.
 * Starts on the last frame of the first clip (tota with almonds). Videos load
 * only when the banner scrolls into view; reduced-motion users just see the
 * next pack's still frame.
 */
export function TotaFetch() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const vids = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fetchNext = () => {
    const next = (idx + 1) % PACKS.length;
    setIdx(next);
    const v = vids.current[next];
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    vids.current.forEach((o, i) => { if (o && i !== next) o.pause(); });
    v.currentTime = 0;
    setPlaying(true);
    v.play().catch(() => setPlaying(false));
  };

  const pack = PACKS[idx];
  return (
    <div ref={box} className="mx-auto mt-6 w-full max-w-[340px] sm:mt-0 sm:w-[320px] lg:w-[360px]">
      {/* Glass frame around the clip */}
      <div className="relative rounded-[28px] border border-white/60 bg-white/25 p-2 shadow-[0_24px_60px_-24px_rgba(60,40,10,.55)] backdrop-blur-xl">
      <button type="button" onClick={fetchNext} aria-label={`Tap Tota to fetch another pack. Now showing ${pack.label}.`}
        className="group relative block aspect-[600/734] w-full overflow-hidden rounded-[21px] ring-1 ring-black/5 transition active:scale-[.99]">
        {PACKS.map((p, i) => (
          <video key={p.key} ref={(el) => { vids.current[i] = el; }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${i === idx ? "opacity-100" : "opacity-0"}`}
            src={visible ? `/video/tota/${p.key}.mp4` : undefined}
            poster={`/video/tota/${p.key}-end.webp`}
            preload={visible && (i === (idx + 1) % PACKS.length || i === idx) ? "auto" : "none"}
            muted playsInline
            onEnded={() => setPlaying(false)}
            aria-hidden={i !== idx} />
        ))}
      </button>
        <span className={`pointer-events-none absolute left-1/2 top-[14%] z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-forest/90 px-3 py-1.5 text-[12px] font-semibold text-cream shadow transition ${playing ? "opacity-0" : "opacity-100"}`}>
          👆 Tap Tota for another pack
        </span>
      </div>
        <p className="px-2 pb-1 pt-2.5 text-center text-[13px] text-muted" aria-live="polite">
          Tota brought: <Link href={`/product/${pack.slug}`} className="font-semibold text-forest underline-offset-2 hover:underline">{pack.label} →</Link>
        </p>
    </div>
  );
}
