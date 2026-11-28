import Image from "next/image";

/** Horizontal Keshilo Nuts lockup: K-leaf-almond mark + KESHILO wordmark + NUTS. */
export function Logo({ tone = "green", size = "md" }: { tone?: "green" | "gold"; size?: "sm" | "md" | "lg" }) {
  const h = size === "lg" ? 52 : size === "sm" ? 34 : 42;
  const mark = tone === "gold" ? "/brand/mark-gold.svg" : "/brand/mark-green.svg";
  const word = tone === "gold" ? "/brand/word-gold.svg" : "/brand/word-green.svg";
  const nuts = tone === "gold" ? "text-gold-light" : "text-gold-dark";
  return (
    <span className="inline-flex items-center gap-2" aria-label="Keshilo Nuts">
      <Image src={mark} alt="" width={Math.round(h * 1.15)} height={h} style={{ height: h, width: "auto" }} priority />
      <span className="flex flex-col items-center leading-none">
        <Image src={word} alt="Keshilo" width={Math.round(h * 2.9)} height={Math.round(h * 0.46)} style={{ height: Math.round(h * 0.46), width: "auto" }} priority />
        <span className={`mt-1 flex items-center gap-1.5 font-display font-semibold tracking-[0.42em] ${nuts}`} style={{ fontSize: Math.max(8, Math.round(h * 0.2)) }}>
          <span className="h-px w-3 bg-current opacity-70" />NUTS<span className="h-px w-3 bg-current opacity-70" />
        </span>
      </span>
    </span>
  );
}
