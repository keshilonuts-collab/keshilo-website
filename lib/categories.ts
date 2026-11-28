import type { Category } from "./types";

/** The 6 fixed Keshilo categories. Colours come from the pouch designs. */
export const CATEGORY_META: Record<Category, { label: string; pack: string; image: string; pouch: string; color: string; text: string }> = {
  almonds: { label: "Almonds", pack: "Premium Almonds", image: "/images/almonds.webp", pouch: "/images/pouch-almonds.webp", color: "#1E4A2F", text: "#F7F0E1" },
  cashews: { label: "Cashews", pack: "Premium Cashews", image: "/images/cashews.webp", pouch: "/images/pouch-cashews.webp", color: "#E7DCC2", text: "#3A2E18" },
  raisins: { label: "Raisins", pack: "Premium Raisins", image: "/images/raisins.webp", pouch: "/images/pouch-raisins.webp", color: "#4A2A4F", text: "#F7F0E1" },
  walnuts: { label: "Walnuts", pack: "Premium Walnuts", image: "/images/walnuts.webp", pouch: "/images/pouch-walnuts.webp", color: "#5A3A24", text: "#F7F0E1" },
  dates: { label: "Dates", pack: "Premium Dates", image: "/images/dates.webp", pouch: "/images/pouch-dates.webp", color: "#6B1F24", text: "#F7F0E1" },
  pistachios: { label: "Pistachios", pack: "Premium Pistachios", image: "/images/pistachios.webp", pouch: "/images/pouch-pistachios.webp", color: "#1F3550", text: "#F7F0E1" },
  combos: { label: "Combos", pack: "Combo Packs", image: "/images/mix-bowl.webp", pouch: "/images/pouches.webp", color: "#8A6A22", text: "#FFF8E7" },
  gifting: { label: "Gifting", pack: "Gift Boxes", image: "/images/lifestyle-bowls.webp", pouch: "/images/pouches.webp", color: "#173A26", text: "#F7F0E1" },
};

export const CATEGORY_LABEL: Record<Category, string> = Object.fromEntries(
  Object.entries(CATEGORY_META).map(([k, v]) => [k, v.label]),
) as Record<Category, string>;
