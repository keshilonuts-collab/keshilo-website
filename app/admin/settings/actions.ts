"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin, toPaise } from "@/lib/admin";
import { razorpayConfigured } from "@/lib/razorpay";

const P = "/admin/settings";

export async function saveSettings(form: FormData) {
  const { db, user } = await requireAdmin();
  const p = z.object({
    order_mode: z.enum(["whatsapp", "razorpay"]),
    whatsapp: z.string().trim().transform((s) => s.replace(/\D/g, "")).pipe(z.string().regex(/^91[6-9]\d{9}$/, "WhatsApp number: 91 followed by the 10-digit mobile number")),
    phone: z.string().trim().min(8).max(20),
    email: z.string().trim().email().max(120),
    instagram: z.string().trim().transform((s) => s.replace(/^@/, "")).pipe(z.string().regex(/^[A-Za-z0-9._]{1,30}$/, "Instagram handle: letters, numbers, . and _")),
    legal_name: z.string().trim().max(120),
    address: z.string().trim().max(300),
    fssai: z.string().trim().regex(/^(\d{14})?$/, "FSSAI licence number has 14 digits"),
    gstin: z.string().trim().toUpperCase().regex(/^([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z])?$/, "GSTIN format looks wrong"),
    announcement: z.string().trim().max(140),
    gift_bag_label: z.string().trim().min(2).max(60).optional().default("Keshilo gift bag"),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) back(P, p.error.issues[0]?.message ?? "Check the form", "error");
  if (p.data!.order_mode === "razorpay" && !razorpayConfigured) back(P, "Razorpay keys are not set on the server yet, so online payments can't be switched on. WhatsApp ordering stays on.", "error");
  const fee = toPaise(form.get("shipping_fee")); const free = toPaise(form.get("free_above"));
  if (fee === null || Number.isNaN(fee) || free === null || Number.isNaN(free)) back(P, "Shipping amounts must be numbers in rupees (use 0 for none).", "error");
  const giftPaise = toPaise(form.get("gift_bag_price")) ?? 0;
  if (Number.isNaN(giftPaise)) back(P, "Gift bag price must be a number in rupees (0 = free).", "error");
  const row = { ...p.data!, shipping_fee_paise: fee, free_shipping_above_paise: free, newsletter_enabled: form.get("newsletter_enabled") === "on",
    gift_bag_enabled: form.get("gift_bag_enabled") === "on", gift_bag_paise: giftPaise, updated_at: new Date().toISOString() };
  const { data: before } = await db.from("store_settings").select("order_mode").eq("id", 1).single();
  const { error } = await db.from("store_settings").update(row).eq("id", 1);
  if (error) back(P, error.message.includes("gift_bag") ? "Run supabase/migrations/002_store_upgrade.sql in Supabase first (gift bag settings)." : "Could not save settings.", "error");
  await logActivity(db, user, before?.order_mode !== row.order_mode ? "settings.order_mode" : "settings.update", "settings", "1", { order_mode: row.order_mode });
  revalidatePath("/", "layout");
  back(P, row.order_mode === "razorpay" ? "Saved. Online payments (Razorpay) are now ON." : "Saved.");
}
