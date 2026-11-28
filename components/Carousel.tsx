"use client";
import { useRef } from "react";
import { ChevronIcon } from "./Icons";

/** Horizontal scroller: swipe on mobile, arrow buttons on desktop. */
export function Carousel({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: "smooth" });
  return (
    <div className="relative" role="region" aria-label={label}>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-4">
        {children}
      </div>
      <button onClick={() => go(-1)} className="absolute -left-4 top-[38%] hidden h-11 w-11 rotate-180 place-items-center rounded-full border border-line bg-white text-forest shadow-card hover:bg-cream lg:grid" aria-label="Previous"><ChevronIcon /></button>
      <button onClick={() => go(1)} className="absolute -right-4 top-[38%] hidden h-11 w-11 place-items-center rounded-full border border-line bg-white text-forest shadow-card hover:bg-cream lg:grid" aria-label="Next"><ChevronIcon /></button>
    </div>
  );
}

export const CarouselItem = ({ children }: { children: React.ReactNode }) => (
  <div className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">{children}</div>
);
