"use client";
import { useEffect, useRef } from "react";

/** Muted, looping brand video. Shows only the poster for reduced-motion users. */
export function HeroVideo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); return; }
    v.play().catch(() => { /* autoplay blocked: poster stays */ });
  }, []);
  return (
    <video ref={ref} className={className} src="/video/keshilo-tota.mp4" poster="/video/keshilo-tota-poster.webp"
      muted loop playsInline autoPlay preload="metadata" aria-label="Keshilo tota picking up a pouch of Keshilo dates" />
  );
}
