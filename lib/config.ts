// Fixed brand details. Everything the owner may want to change later
// (WhatsApp number, shipping fee, legal details, order mode) lives in
// Admin -> Settings; the values below are only the defaults.
export const STORE = {
  name: "Keshilo Nuts",
  tagline: "A taste of nature’s finest",
  currency: "INR",
} as const;

export type OrderMode = "whatsapp" | "razorpay";

export interface StoreSettings {
  orderMode: OrderMode;
  whatsapp: string; // digits only, e.g. 919555661865
  phone: string;
  email: string;
  instagram: string;
  shippingFeePaise: number;
  freeShippingAbovePaise: number;
  legalName: string;
  address: string;
  fssai: string;
  gstin: string;
  announcement: string;
  newsletterEnabled: boolean;
  giftBagEnabled: boolean;
  giftBagPaise: number;
  giftBagLabel: string;
  /** Website on/off switch (migration 003). Off = visitors see the offline image. */
  siteLive: boolean;
  offlineImage: string;
  offlineMessage: string;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  orderMode: "whatsapp",
  whatsapp: "919555661865",
  phone: "+91 95556 61865",
  email: "keshilonuts@gmail.com",
  instagram: "keshilonuts",
  shippingFeePaise: 4900,
  freeShippingAbovePaise: 59900,
  legalName: "",
  address: "",
  fssai: "",
  gstin: "",
  announcement: "",
  newsletterEnabled: false,
  giftBagEnabled: false,
  giftBagPaise: 0,
  giftBagLabel: "Keshilo gift bag",
  siteLive: true,
  offlineImage: "",
  offlineMessage: "",
};

export function shippingFor(subtotalPaise: number, s: Pick<StoreSettings, "shippingFeePaise" | "freeShippingAbovePaise">): number {
  if (subtotalPaise <= 0) return 0;
  return subtotalPaise >= s.freeShippingAbovePaise ? 0 : s.shippingFeePaise;
}

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle.replace(/^@/, "")}/`;
export const whatsappUrl = (digits: string, text?: string) =>
  `https://wa.me/${digits.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Cookie that lets an admin see the shop while the website is switched off (this browser only). */
export const PREVIEW_COOKIE = "keshilo_preview";
