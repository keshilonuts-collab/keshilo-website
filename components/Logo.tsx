import Image from "next/image";

/**
 * Keshilo Nuts 3D gold logo. "row" = K mark + KESHILO NUTS side by side (header, footer);
 * "stack" = the full stacked logo (hero, shutter, closing block).
 * Gold reads best on the dark green brand colour.
 */
export function Logo({ size = "md", layout = "row", className = "" }: { size?: "sm" | "md" | "lg"; layout?: "row" | "stack"; className?: string; tone?: string }) {
  if (layout === "stack") {
    const w = size === "lg" ? 360 : size === "sm" ? 160 : 260;
    return <Image src="/brand/logo-3d.webp" alt="Keshilo Nuts" width={720} height={547} style={{ width: w, height: "auto" }} className={className} priority />;
  }
  const h = size === "lg" ? 56 : size === "sm" ? 38 : 46;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label="Keshilo Nuts">
      <Image src="/brand/mark-3d.webp" alt="Keshilo Nuts logo" width={360} height={291} style={{ height: h, width: "auto" }} priority />
      <Image src="/brand/word-3d.webp" alt="Keshilo Nuts" width={600} height={154} style={{ height: Math.round(h * 0.62), width: "auto" }} priority />
    </span>
  );
}
