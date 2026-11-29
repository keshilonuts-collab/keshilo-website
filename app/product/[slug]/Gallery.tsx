"use client";
import Image from "next/image";
import { useState } from "react";
import { WishButton } from "@/components/WishButton";

export function Gallery({ images, name, slug }: { images: string[]; name: string; slug: string }) {
  const [i, setI] = useState(0);
  const list = images.length ? images : ["/images/pouches.webp"];
  const remote = (s: string) => s.startsWith("http");
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-cream shadow-card">
        <Image src={list[i]} alt={`${name}${i ? ` — image ${i + 1}` : ""}`} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" priority unoptimized={remote(list[i])} />
        <WishButton slug={slug} name={name} className="absolute right-3 top-3 h-11 w-11" />
        {list[i].includes("/pouch-") && <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-[11px] text-muted">Packaging mockup</span>}
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-2">
          {list.map((src, k) => (
            <button key={src + k} onClick={() => setI(k)} aria-label={`Show image ${k + 1}`} aria-current={k === i}
              className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 ${k === i ? "border-gold" : "border-transparent opacity-75"}`}>
              <Image src={src} alt={`${name} thumbnail ${k + 1}`} fill sizes="80px" className="object-cover" unoptimized={remote(src)} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
