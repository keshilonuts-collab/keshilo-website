import { discountPct, rupees } from "@/lib/format";

export function Price({ price, mrp, size = "md" }: { price: number | null; mrp: number | null; size?: "sm" | "md" | "lg" }) {
  if (price === null) return <span className="text-[13px] font-semibold italic text-muted">Price coming soon</span>;
  const off = mrp ? discountPct(price, mrp) : 0;
  const big = size === "lg" ? "text-3xl" : size === "sm" ? "text-[15px]" : "text-lg";
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={`font-bold tabular-nums text-forest ${big}`}>{rupees(price)}</span>
      {off > 0 && mrp && <s className="text-[13px] text-muted tabular-nums">{rupees(mrp)}</s>}
      {off > 0 && <span className="text-[12px] font-semibold text-gold-dark">{off}% off</span>}
    </span>
  );
}
