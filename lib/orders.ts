import "server-only";
import crypto from "node:crypto";
import { priceBook } from "./catalog";
import { shippingFor, type StoreSettings } from "./config";
import { rupees } from "./format";
import { adminClient } from "./supabase/server";

export type OrderLine = { sku: string; product_slug: string; name: string; label: string; price_paise: number; qty: number };
export type Totals = { subtotal: number; discount: number; shipping: number; giftBag: number; total: number };

export class OrderError extends Error {
  constructor(message: string, public status = 409) { super(message); }
}

/** Builds order lines from SKUs using server prices and stock. Throws OrderError. */
export async function buildLines(items: Array<{ sku: string; qty: number }>): Promise<OrderLine[]> {
  const book = await priceBook();
  const merged = new Map<string, number>();
  for (const i of items) merged.set(i.sku, Math.min(20, (merged.get(i.sku) ?? 0) + i.qty));
  const lines: OrderLine[] = [];
  for (const [sku, qty] of merged) {
    const hit = book.get(sku);
    if (!hit || !hit.variant.active) throw new OrderError("An item in your cart is no longer available. Please refresh.");
    if (hit.variant.pricePaise === null) throw new OrderError(`${hit.product.name} (${hit.variant.label}) is not priced yet.`);
    if (hit.variant.stock < qty) {
      throw new OrderError(hit.variant.stock > 0
        ? `Only ${hit.variant.stock} left of ${hit.product.name} (${hit.variant.label}).`
        : `${hit.product.name} (${hit.variant.label}) is out of stock.`);
    }
    lines.push({ sku, product_slug: hit.product.slug, name: hit.product.name, label: hit.variant.label, price_paise: hit.variant.pricePaise, qty });
  }
  return lines;
}

export function totals(lines: OrderLine[], discount: number, s: StoreSettings, wantGiftBag = false): Totals {
  const subtotal = lines.reduce((a, l) => a + l.price_paise * l.qty, 0);
  const d = Math.min(discount, subtotal);
  const shipping = shippingFor(subtotal - d, s);
  const giftBag = wantGiftBag && s.giftBagEnabled ? s.giftBagPaise : 0;
  return { subtotal, discount: d, shipping, giftBag, total: subtotal - d + shipping + giftBag };
}

/** Preview a coupon's discount without using it. */
export async function previewCoupon(code: string, subtotal: number): Promise<number> {
  const db = adminClient();
  if (!db || !code) return 0;
  const { data } = await db.rpc("coupon_discount", { p_code: code, p_subtotal: subtotal });
  return typeof data === "number" ? data : 0;
}

export function whatsappMessage(o: {
  orderNumber: string; lines: OrderLine[]; t: Totals; coupon?: string;
  customer: { name: string; phone: string; line1: string; line2?: string; city: string; state: string; pincode: string };
  note?: string;
  giftBag?: { label: string; message: string } | null;
}): string {
  const items = o.lines.map((l) => `• ${l.name} (${l.label}) × ${l.qty} = ${rupees(l.price_paise * l.qty)}`).join("\n");
  const c = o.customer;
  return [
    `Hello Keshilo Nuts! I'd like to place an order.`,
    ``,
    `Order no: ${o.orderNumber}`,
    items,
    ``,
    `Subtotal: ${rupees(o.t.subtotal)}`,
    o.t.discount ? `Discount${o.coupon ? ` (${o.coupon})` : ""}: −${rupees(o.t.discount)}` : null,
    `Shipping: ${o.t.shipping ? rupees(o.t.shipping) : "Free"}`,
    o.giftBag ? `${o.giftBag.label}: ${o.t.giftBag ? rupees(o.t.giftBag) : "Free"}` : null,
    `Total: ${rupees(o.t.total)}`,
    ``,
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    `Address: ${[c.line1, c.line2, c.city, c.state, c.pincode].filter(Boolean).join(", ")}`,
    o.note ? `Note: ${o.note}` : null,
    o.giftBag?.message ? `Gift message: ${o.giftBag.message}` : null,
  ].filter((x) => x !== null).join("\n");
}

/** Short reference used when there is no database yet. */
export const tempReference = () => "KN-" + crypto.randomBytes(3).toString("hex").toUpperCase();
