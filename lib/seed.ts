import { CATEGORY_META } from "./categories";
import type { Category, Product } from "./types";

/**
 * Starter catalogue: the 6 Keshilo packs, each in 50 g / 100 g / 250 g.
 * Used when Supabase is not connected, and as the data inserted by supabase/seed.sql.
 *
 * There are NO real prices or stock here on purpose. Until the owner enters them
 * in Admin -> Products, every pack shows "Price coming soon".
 * Set DEMO_PRICES=1 in .env.local to preview the shop with clearly marked sample prices.
 */
export const SIZES = ["50 g", "100 g", "250 g"] as const;

export const skuFor = (category: Category, label: string) =>
  `KN-${category.slice(0, 3).toUpperCase()}-${label.replace(/\s/g, "").toUpperCase()}`;

type Seed = Pick<Product, "category" | "short" | "description">;
const SEEDS: Seed[] = [
  { category: "almonds", short: "Whole almonds, sorted and packed fresh.", description: "Whole almonds packed in a resealable Keshilo pouch. Good for everyday snacking, sweets and gifting." },
  { category: "cashews", short: "Whole cashews with a creamy bite.", description: "Whole cashews packed in a resealable Keshilo pouch. Snack on them as they are or use them in cooking and sweets." },
  { category: "raisins", short: "Golden raisins, soft and sweet.", description: "Golden raisins packed in a resealable Keshilo pouch. Use them in kheer, baking and trail mixes, or eat them straight from the pack." },
  { category: "walnuts", short: "Walnut kernels with a mild taste.", description: "Walnut kernels packed in a resealable Keshilo pouch. Add them to breakfast bowls and desserts, or eat them as they are." },
  { category: "dates", short: "Soft dates with a rich sweetness.", description: "Soft dates packed in a resealable Keshilo pouch. A favourite for festive platters and everyday snacking." },
  { category: "pistachios", short: "In-shell pistachios, easy to open.", description: "In-shell pistachios packed in a resealable Keshilo pouch for easy snacking." },
];

export const SEED_PRODUCTS: Product[] = SEEDS.map((s, i) => {
  const m = CATEGORY_META[s.category];
  return {
    slug: `premium-${s.category}`,
    name: m.pack,
    category: s.category,
    short: s.short,
    description: s.description,
    image: m.image,
    images: [m.image, m.pouch],
    accent: m.color,
    ingredients: "",
    nutrition: "",
    allergens: "",
    storageInfo: "",
    featured: true,
    bestseller: i < 4,
    isNew: false,
    collections: [...(["almonds", "cashews", "pistachios", "walnuts"].includes(s.category) ? ["crowd_favourites"] : []), ...(["dates", "walnuts", "almonds", "raisins"].includes(s.category) ? ["season_picks"] : [])],
    needs: ["everyday", ...(["dates", "almonds", "raisins", "cashews"].includes(s.category) ? ["vrat"] : []), ...(["raisins", "cashews", "almonds", "walnuts"].includes(s.category) ? ["baking"] : [])],
    rating: null,
    variants: SIZES.map((label) => ({ sku: skuFor(s.category, label), label, pricePaise: null, mrpPaise: null, stock: 0, active: true })),
  };
});

/** Sample prices for local preview only (DEMO_PRICES=1). Never used with a real database. */
const DEMO: Partial<Record<Category, [number, number, number]>> = {
  almonds: [99, 189, 449], cashews: [109, 209, 499], raisins: [59, 109, 249],
  walnuts: [129, 249, 599], dates: [79, 149, 349], pistachios: [149, 289, 699],
};
export function withDemoPrices(list: Product[]): Product[] {
  return list.map((p) => ({
    ...p,
    variants: p.variants.map((v, i) => {
      const price = (DEMO[p.category]?.[i] ?? 199) * 100;
      return { ...v, pricePaise: price, mrpPaise: Math.round(price * 1.2 / 100) * 100, stock: 25 };
    }),
  }));
}
