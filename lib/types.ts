export const CATEGORIES = ["almonds", "cashews", "raisins", "walnuts", "dates", "pistachios", "combos", "gifting"] as const;
/** The six single-nut packs (combos and gifting are extra categories). */
export const NUT_CATEGORIES = ["almonds", "cashews", "raisins", "walnuts", "dates", "pistachios"] as const;

export const COLLECTIONS = { crowd_favourites: "Our crowd favourites", season_picks: "Picks of the season", latest_launches: "Latest launches" } as const;
export type Collection = keyof typeof COLLECTIONS;
export const NEEDS = { everyday: "Everyday Snacking", gifting: "Gift Ready", vrat: "Vrat Friendly", baking: "Baking & Sweets" } as const;
export type Need = keyof typeof NEEDS;
export type Category = (typeof CATEGORIES)[number];

export interface Variant {
  id?: string;
  sku: string;
  label: string; // "50 g", "100 g", "250 g"
  /** null until the owner enters a real price in the admin panel */
  pricePaise: number | null;
  mrpPaise: number | null;
  stock: number;
  active: boolean;
}

export interface Product {
  id?: string;
  slug: string;
  name: string;
  category: Category;
  short: string;
  description: string;
  image: string;
  images: string[];
  accent: string;
  ingredients: string;
  nutrition: string;
  allergens: string;
  storageInfo: string;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  collections: string[];
  needs: string[];
  /** From approved reviews only; null when there are none. */
  rating: { avg: number; count: number } | null;
  variants: Variant[];
}

export function isBuyable(v: Variant): v is Variant & { pricePaise: number } {
  return v.active && v.pricePaise !== null && v.stock > 0;
}

/** Lowest real price among a product's active variants, or null if none is priced yet. */
export function fromPrice(p: Product): { price: number; mrp: number | null } | null {
  const priced = p.variants.filter((v) => v.active && v.pricePaise !== null);
  if (!priced.length) return null;
  const v = priced.reduce((a, b) => ((a.pricePaise as number) <= (b.pricePaise as number) ? a : b));
  return { price: v.pricePaise as number, mrp: v.mrpPaise };
}
