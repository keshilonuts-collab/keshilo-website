import "server-only";
import { cache } from "react";
import { SEED_PRODUCTS, withDemoPrices } from "./seed";
import type { Product } from "./types";
import { adminClient } from "./supabase/server";

export const demoMode = () => process.env.DEMO_PRICES === "1" && !adminClient();

type VRow = { id: string; sku: string; label: string; price_paise: number | null; mrp_paise: number | null; stock: number; active: boolean; sort: number };
export type ProductRow = {
  id: string; slug: string; name: string; category: Product["category"]; short: string; description: string;
  image: string; images: string[]; accent: string; ingredients: string; nutrition: string; allergens: string;
  storage_info: string; featured: boolean; bestseller: boolean; is_new: boolean; collections: string[]; needs: string[]; active: boolean; sort: number; product_variants: VRow[];
};
export const PRODUCT_SELECT =
  "id,slug,name,category,short,description,image,images,accent,ingredients,nutrition,allergens,storage_info,featured,bestseller,is_new,collections,needs,active,sort,product_variants(id,sku,label,price_paise,mrp_paise,stock,active,sort)";

/** Same as PRODUCT_SELECT without the columns added in migration 002 (keeps the shop working before it is run). */
export const LEGACY_SELECT = PRODUCT_SELECT.replace("is_new,collections,needs,", "");

export function mapProduct(r: ProductRow, includeInactiveVariants = false, rating: Product["rating"] = null): Product {
  return {
    id: r.id, slug: r.slug, name: r.name, category: r.category, short: r.short, description: r.description,
    image: r.image || r.images?.[0] || "", images: r.images?.length ? r.images : r.image ? [r.image] : [],
    accent: r.accent, ingredients: r.ingredients, nutrition: r.nutrition, allergens: r.allergens,
    storageInfo: r.storage_info, featured: r.featured, bestseller: r.bestseller,
    isNew: r.is_new ?? false, collections: r.collections ?? [], needs: r.needs ?? [], rating,
    variants: [...r.product_variants]
      .filter((x) => includeInactiveVariants || x.active)
      .sort((a, b) => a.sort - b.sort)
      .map((x) => ({ id: x.id, sku: x.sku, label: x.label, pricePaise: x.price_paise, mrpPaise: x.mrp_paise, stock: x.stock, active: x.active })),
  };
}

/** Active products from Supabase when connected, otherwise the starter catalogue. */
export const getProducts = cache(async (): Promise<Product[]> => {
  const db = adminClient();
  if (!db) return demoMode() ? withDemoPrices(SEED_PRODUCTS) : SEED_PRODUCTS;
  const [{ data, error }, { data: reviews }] = await Promise.all([
    db.from("products").select(PRODUCT_SELECT).eq("active", true).order("sort")
      .then(async (res) => (res.error ? db.from("products").select(LEGACY_SELECT).eq("active", true).order("sort") : res)),
    db.from("reviews").select("product_id,rating").eq("status", "approved").limit(5000),
  ]);
  if (error || !data) return [];
  // Ratings come only from approved reviews.
  const agg = new Map<string, { sum: number; count: number }>();
  for (const r of (reviews ?? []) as Array<{ product_id: string; rating: number }>) {
    const a = agg.get(r.product_id) ?? { sum: 0, count: 0 };
    a.sum += r.rating; a.count += 1; agg.set(r.product_id, a);
  }
  return (data as unknown as ProductRow[]).map((r) => {
    const a = agg.get(r.id);
    return mapProduct(r, false, a ? { avg: a.sum / a.count, count: a.count } : null);
  });
});

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

/** Server-side price lookup by SKU. Never trust prices sent by the browser. */
export async function priceBook() {
  const map = new Map<string, { product: Product; variant: Product["variants"][number] }>();
  for (const product of await getProducts()) for (const variant of product.variants) map.set(variant.sku, { product, variant });
  return map;
}
