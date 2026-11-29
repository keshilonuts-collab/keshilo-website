import type { Category } from "./types";

/** The 6 fixed Keshilo categories. Colours come from the pouch designs. */
export const CATEGORY_META: Record<Category, { label: string; pack: string; image: string; pouch: string; color: string; text: string }> = {
  almonds: { label: "Almonds", pack: "Premium Almonds", image: "/images/almonds.webp", pouch: "/images/pouch-almonds.webp", color: "#1E4A2F", text: "#F7F0E1" },
  cashews: { label: "Cashews", pack: "Premium Cashews", image: "/images/cashews.webp", pouch: "/images/pouch-cashews.webp", color: "#E7DCC2", text: "#3A2E18" },
  raisins: { label: "Raisins", pack: "Premium Raisins", image: "/images/raisins.webp", pouch: "/images/pouch-raisins.webp", color: "#4A2A4F", text: "#F7F0E1" },
  walnuts: { label: "Walnuts", pack: "Premium Walnuts", image: "/images/walnuts.webp", pouch: "/images/pouch-walnuts.webp", color: "#5A3A24", text: "#F7F0E1" },
  dates: { label: "Dates", pack: "Premium Dates", image: "/images/dates.webp", pouch: "/images/pouch-dates.webp", color: "#6B1F24", text: "#F7F0E1" },
  pistachios: { label: "Pistachios", pack: "Premium Pistachios", image: "/images/pistachios.webp", pouch: "/images/pouch-pistachios.webp", color: "#1F3550", text: "#F7F0E1" },
  combos: { label: "Combos", pack: "Combo Packs", image: "/images/combos.webp", pouch: "/images/combos.webp", color: "#8A6A22", text: "#FFF8E7" },
  gifting: { label: "Gifting", pack: "Gift Boxes", image: "/images/gifting.webp", pouch: "/images/gifting.webp", color: "#173A26", text: "#F7F0E1" },
};

export const CATEGORY_LABEL: Record<Category, string> = Object.fromEntries(
  Object.entries(CATEGORY_META).map(([k, v]) => [k, v.label]),
) as Record<Category, string>;

/** Short, factual intro shown under each category grid (gives every category page its own text). */
export const CATEGORY_INTRO: Record<Category, { h1: string; text: string }> = {
  almonds: { h1: "Premium Almonds", text: "Whole almonds, sorted and packed fresh in resealable Keshilo pouches. Soak a handful overnight for breakfast, add them to kheer and halwa, or carry a 50 g pack for snacking on the go. Choose 50 g, 100 g or 250 g." },
  cashews: { h1: "Premium Cashews", text: "Whole cashews with a creamy bite, packed fresh in resealable pouches. Great on their own, roasted with a pinch of salt, or ground into rich gravies and sweets. Available in 50 g, 100 g and 250 g packs." },
  raisins: { h1: "Premium Raisins", text: "Golden raisins that are soft and naturally sweet. Toss them into poha, upma, pulao, kheer or your morning oats, or eat them straight from the pack. Resealable 50 g, 100 g and 250 g pouches." },
  walnuts: { h1: "Premium Walnuts", text: "Walnut kernels with a mild, buttery taste, packed so they stay crunchy. Add them to salads, cakes, brownies and smoothie bowls, or pair them with dates for a quick snack. Choose 50 g, 100 g or 250 g." },
  dates: { h1: "Premium Dates", text: "Soft dates with a rich, caramel-like sweetness. A natural sweet bite after meals, a classic for breaking a fast, and a simple swap for sugar in laddoos and shakes. Resealable 50 g, 100 g and 250 g pouches." },
  pistachios: { h1: "Premium Pistachios", text: "In-shell pistachios that are easy to open and fun to share. Snack on them as they are, or shell and chop them over sweets, kulfi and desserts. Available in 50 g, 100 g and 250 g packs." },
  combos: { h1: "Dry Fruit Combo Packs", text: "Combos bring several Keshilo dry fruits together for better value, so you can stock up on almonds, cashews, raisins and more in one order. Ask us on WhatsApp for the combos available right now." },
  gifting: { h1: "Dry Fruit Gift Boxes", text: "Keshilo gift boxes are made for Diwali, Raksha Bandhan, weddings and thank-you gifts. For large orders we can add names, your logo and a message card. Tell us the occasion and budget and we will suggest a box." },
};
