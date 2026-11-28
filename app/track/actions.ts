"use server";
import { z } from "zod";
import type { OrderStatus } from "@/lib/order-status";
import { rateLimit } from "@/lib/security";
import { adminClient } from "@/lib/supabase/server";

export type TrackState = {
  error: string;
  order?: { number: string; status: OrderStatus; date: string; total: number; items: string[]; courier: string; trackingNumber: string; trackingUrl: string };
};

const schema = z.object({
  orderNumber: z.string().trim().toUpperCase().regex(/^KN\d{3,10}$/, "Enter a valid order number, like KN1001."),
  phone: z.string().trim().transform((s) => s.replace(/\D/g, "").slice(-10)).pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter the 10-digit mobile number.")),
});

/** Public lookup: needs BOTH order number and phone, and is rate limited (stops guessing). */
export async function trackOrder(_: TrackState, form: FormData): Promise<TrackState> {
  if (!(await rateLimit("track", 10, 600))) return { error: "Too many attempts. Please wait a few minutes." };
  const parsed = schema.safeParse({ orderNumber: form.get("orderNumber"), phone: form.get("phone") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the details." };
  const db = adminClient();
  if (!db) return { error: "Online tracking is not available yet. Please WhatsApp us your order number." };
  const { data: o } = await db
    .from("orders")
    .select("order_number,status,phone,total_paise,created_at,courier,tracking_number,tracking_url,order_items(name,label,qty)")
    .eq("order_number", parsed.data.orderNumber)
    .maybeSingle();
  // Same message for "no such order" and "wrong phone", so order numbers can't be probed.
  if (!o || o.phone.replace(/\D/g, "").slice(-10) !== parsed.data.phone) return { error: "We couldn't find an order with those details." };
  return {
    error: "",
    order: {
      number: o.order_number, status: o.status as OrderStatus, total: o.total_paise,
      date: new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      items: (o.order_items as Array<{ name: string; label: string; qty: number }>).map((i) => `${i.name} (${i.label}) × ${i.qty}`),
      courier: o.courier, trackingNumber: o.tracking_number, trackingUrl: /^https:\/\//.test(o.tracking_url) ? o.tracking_url : "",
    },
  };
}
