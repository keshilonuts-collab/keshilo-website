"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { back, logActivity, requireAdmin, safeUrl, toPaise, uploadImage } from "@/lib/admin";
import { razorpayConfigured } from "@/lib/razorpay";
import { PREVIEW_COOKIE, makePreviewToken } from "@/lib/site-switch";

const P = "/admin/settings";

/** Accepts "9876543210", "+91 98765 43210", "919876543210" … and stores 91XXXXXXXXXX. */
const in91 = (v: unknown) => {
  const d = String(v ?? "").replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d.length === 12 && d.startsWith("91") ? d : d.replace(/^0+/, "");
};

export async function saveSettings(form: FormData) {
  const { db, user } = await requireAdmin();
  const raw = Object.fromEntries(form);
  const p = z.object({
    order_mode: z.enum(["whatsapp", "razorpay"], { message: "Choose how customers order" }),
    whatsapp: z.preprocess(in91, z.string().regex(/^91[6-9]\d{9}$/, "WhatsApp number: the 10-digit mobile number (91 is added for you)")),
    phone: z.string().trim().min(8, "Phone shown on site: enter a full phone number").max(20, "Phone shown on site is too long"),
    email: z.string().trim().email("Email: enter a valid email address").max(120),
    instagram: z.string().trim().transform((s) => s.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, ""))
      .pipe(z.string().regex(/^[A-Za-z0-9._]{0,30}$/, "Instagram handle: letters, numbers, . and _ only")),
    legal_name: z.string().trim().max(120, "Legal business name is too long"),
    address: z.string().trim().max(300, "Business address is too long"),
    fssai: z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^(\d{14})?$/, "FSSAI licence number must be 14 digits (or leave it empty)")),
    gstin: z.string().trim().toUpperCase().regex(/^([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z])?$/, "GSTIN format looks wrong (15 characters, or leave it empty)"),
    announcement: z.string().trim().max(140, "Announcement is too long (max 140 characters)"),
    gift_bag_label: z.string().trim().max(60).transform((s) => (s.length >= 2 ? s : "Keshilo gift bag")),
  }).safeParse({ ...raw, gift_bag_label: raw.gift_bag_label ?? "", fssai: raw.fssai ?? "", gstin: raw.gstin ?? "", legal_name: raw.legal_name ?? "", address: raw.address ?? "", announcement: raw.announcement ?? "", instagram: raw.instagram ?? "" });
  if (!p.success) back(P, p.error.issues[0]?.message ?? "Check the form", "error");
  if (p.data!.order_mode === "razorpay" && !razorpayConfigured) back(P, "Razorpay keys are not set on the server yet, so online payments can't be switched on. WhatsApp ordering stays on.", "error");
  const fee = toPaise(form.get("shipping_fee") || "0"); const free = toPaise(form.get("free_above") || "0");
  if (fee === null || Number.isNaN(fee) || free === null || Number.isNaN(free)) back(P, "Delivery amounts must be numbers in rupees, e.g. 49 (use 0 for none).", "error");
  const giftPaise = toPaise(form.get("gift_bag_price") || "0") ?? 0;
  if (Number.isNaN(giftPaise)) back(P, "Gift bag price must be a number in rupees (0 = free).", "error");

  const { gift_bag_label, ...base } = p.data!;
  const core = { ...base, shipping_fee_paise: fee, free_shipping_above_paise: free, newsletter_enabled: form.get("newsletter_enabled") === "on", updated_at: new Date().toISOString() };
  const gift = { gift_bag_enabled: form.get("gift_bag_enabled") === "on", gift_bag_paise: giftPaise, gift_bag_label };

  const { data: before } = await db.from("store_settings").select("order_mode").eq("id", 1).maybeSingle();
  // Save; if the settings row is missing (fresh database), create it.
  const save = async (row: Record<string, unknown>) => {
    const { data, error } = await db.from("store_settings").update(row).eq("id", 1).select("id");
    if (!error && (!data || data.length === 0)) return (await db.from("store_settings").insert({ id: 1, ...row })).error;
    return error;
  };
  let note = "";
  let error = await save({ ...core, ...gift });
  if (error && /gift_bag/.test(error.message)) {
    // Older database without the gift bag columns: save everything else, and say what to run.
    error = await save(core);
    note = " Gift bag settings were not saved: run supabase/migrations/002_store_upgrade.sql in Supabase SQL Editor once.";
  }
  if (error) {
    console.error("saveSettings failed:", error.code, error.message);
    back(P, `Could not save settings: ${error.message.slice(0, 160)}`, "error");
  }
  await logActivity(db, user, before?.order_mode !== core.order_mode ? "settings.order_mode" : "settings.update", "settings", "1", { order_mode: core.order_mode });
  revalidatePath("/", "layout");
  revalidatePath(P);
  back(P, (core.order_mode === "razorpay" ? "Saved. Online payments (Razorpay) are now ON." : "Saved.") + note);
}


/** Website on/off switch, with the image (and optional message) visitors see while it is off. */
export async function saveSiteMode(form: FormData) {
  const { db, user } = await requireAdmin();
  const live = form.get("site_live") === "on";
  const message = String(form.get("offline_message") ?? "").trim().slice(0, 200);
  const { data: cur } = await db.from("store_settings").select("offline_image_url").eq("id", 1).maybeSingle();
  let image: string = (cur as { offline_image_url?: string } | null)?.offline_image_url ?? "";
  try {
    const uploaded = await uploadImage(db, form.get("offline_image"), "site");
    if (uploaded) image = uploaded;
    else if (safeUrl(form.get("offline_image_url"))) image = safeUrl(form.get("offline_image_url"));
  } catch (e) {
    back(P, e instanceof Error ? e.message : "Could not upload the image.", "error");
  }
  if (form.get("remove_image") === "on") image = "";
  const { error } = await db.from("store_settings").update({ site_live: live, offline_image_url: image, offline_message: message, updated_at: new Date().toISOString() }).eq("id", 1);
  if (error) {
    back(P, /site_live|offline_/.test(error.message)
      ? "The on/off switch needs one database update: run supabase/migrations/003_site_switch.sql in Supabase → SQL Editor, then try again."
      : `Could not save: ${error.message.slice(0, 160)}`, "error");
  }
  await logActivity(db, user, live ? "site.on" : "site.off", "settings", "1", { image: Boolean(image) });
  revalidatePath("/", "layout");
  back(P, live ? "Website is ON. Visitors see the shop." : "Website is OFF. Visitors now see your offline image; the admin panel still works.");
}

/** Lets the owner look at the real shop while it is switched off (this browser only, 1 day). */
export async function previewSite() {
  await requireAdmin();
  (await cookies()).set(PREVIEW_COOKIE, await makePreviewToken(24), { path: "/", maxAge: 60 * 60 * 24, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
  redirect("/");
}
