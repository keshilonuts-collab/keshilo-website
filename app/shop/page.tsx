import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { CATEGORIES, NEEDS } from "@/lib/types";
import { ShopClient } from "./ShopClient";
import { Breadcrumbs } from "@/components/Seo";

export const metadata: Metadata = {
  title: "Shop all dry fruits",
  description: "Premium almonds, cashews, raisins, walnuts, dates and pistachios in 50 g, 100 g and 250 g packs.",
  alternates: { canonical: "/shop" },
};
export const revalidate = 60;

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; need?: string }> }) {
  const sp = await searchParams;
  const products = await getProducts();
  const cat = (CATEGORIES as readonly string[]).includes(sp.category ?? "") ? sp.category! : "";
  return (
    <section className="wrap py-10">
      <Breadcrumbs className="mb-4" items={[{ name: "Shop", href: "/shop" }]} />
      <p className="eyebrow">Shop</p>
      <h1 className="h-display mt-3 text-3xl sm:text-4xl">All dry fruits</h1>
      <ShopClient products={products} initialCategory={cat} initialQuery={(sp.q ?? "").slice(0, 60)} initialNeed={sp.need && sp.need in NEEDS ? sp.need : ""} />
    </section>
  );
}
