"use client";
import { useEffect, useRef } from "react";

/**
 * Muted brand video that plays once and then holds its last frame (the tota with the pouch).
 * It no longer loops: looping jumped from the end back to the empty opening shot, so the tota
 * vanished and flew in again. Reduced-motion users see only the poster.
 */
export function HeroVideo({ className = "", decorative = false }: { className?: string; decorative?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); return; }
    // A copy hidden at this screen size (display:none) is not played, so it costs nothing.
    if (!v.offsetParent && getComputedStyle(v).position !== "fixed") return;
    v.play().catch(() => { /* autoplay blocked: poster stays */ });
  }, []);
  return (
    <video ref={ref} className={className} src="/video/keshilo-tota.mp4" poster="/video/keshilo-tota-poster.webp"
      muted playsInline preload="metadata" {...(decorative ? { "aria-hidden": true, tabIndex: -1 } : { "aria-label": "Keshilo tota picking up a pouch of Keshilo dates" })} />
  );
}
