"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin, toPaise } from "@/lib/admin";

export async function createCoupon(form: FormData) {
  const { db, user } = await requireAdmin();
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) back("/admin/coupons", "Code: 3–24 letters, numbers, _ or -", "error");
  const kind = form.get("kind") === "flat" ? "flat" : "percent";
  const raw = String(form.get("value") ?? "").trim();
  const value = kind === "percent" ? Number(raw) : toPaise(raw);
  if (!value || Number.isNaN(value) || (kind === "percent" && (!Number.isInteger(value) || value < 1 || value > 90))) back("/admin/coupons", kind === "percent" ? "Percent must be a whole number from 1 to 90." : "Enter the ₹ amount.", "error");
  const min = toPaise(form.get("min")) ?? 0; const max = toPaise(form.get("max"));
  if (Number.isNaN(min) || Number.isNaN(max)) back("/admin/coupons", "Amounts must be numbers.", "error");
  const limit = form.get("limit") ? z.coerce.number().int().min(1).safeParse(form.get("limit")) : null;
  if (limit && !limit.success) back("/admin/coupons", "Usage limit must be a whole number.", "error");
  const ends = String(form.get("ends") ?? "");
  const { error } = await db.from("coupons").insert({
    code, kind, value, min_subtotal_paise: min, max_discount_paise: max, usage_limit: limit?.success ? limit.data : null,
    ends_at: /^\d{4}-\d{2}-\d{2}$/.test(ends) ? `${ends}T23:59:59+05:30` : null,
  });
  if (error) back("/admin/coupons", error.code === "23505" ? "That code already exists." : "Could not create coupon.", "error");
  await logActivity(db, user, "coupon.create", "coupon", code, { kind, value });
  revalidatePath("/admin/coupons");
  back("/admin/coupons", `Coupon ${code} created.`);
}

export async function toggleCoupon(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.string().uuid().parse(form.get("id"));
  const active = form.get("active") === "1";
  await db.from("coupons").update({ active }).eq("id", id);
  await logActivity(db, user, active ? "coupon.enable" : "coupon.disable", "coupon", id);
  revalidatePath("/admin/coupons");
  back("/admin/coupons", active ? "Coupon turned on." : "Coupon turned off.");
}

export async function deleteCoupon(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.string().uuid().parse(form.get("id"));
  await db.from("coupons").delete().eq("id", id);
  await logActivity(db, user, "coupon.delete", "coupon", id);
  revalidatePath("/admin/coupons");
  back("/admin/coupons", "Coupon deleted.");
}
