"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES } from "@/lib/order-status";

const id = z.string().uuid();

export async function setStatus(form: FormData) {
  const { db, user } = await requireAdmin();
  const p = z.object({ id, status: z.enum(ORDER_STATUSES) }).safeParse(Object.fromEntries(form));
  if (!p.success) back("/admin/orders", "Invalid status", "error");
  const { data: before } = await db.from("orders").select("status,order_number").eq("id", p.data!.id).maybeSingle();
  // set_order_status deducts stock on confirm and restores it on cancel — exactly once.
  const { error } = await db.rpc("set_order_status", { p_order_id: p.data!.id, p_status: p.data!.status, p_actor: user.id });
  if (error) back(`/admin/orders/${p.data!.id}`, "Could not update status: " + error.message, "error");
  await logActivity(db, user, "order.status", "order", p.data!.id, { order: before?.order_number, from: before?.status, to: p.data!.status });
  revalidatePath("/admin", "layout");
  back(`/admin/orders/${p.data!.id}`, `Status changed to ${p.data!.status}.`);
}

export async function saveShipping(form: FormData) {
  const { db, user } = await requireAdmin();
  const p = z.object({
    id,
    courier: z.string().trim().max(60),
    tracking_number: z.string().trim().max(60),
    tracking_url: z.union([z.literal(""), z.string().trim().url().startsWith("https://")]),
    admin_note: z.string().trim().max(1000),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) back(`/admin/orders/${form.get("id")}`, "Tracking link must start with https://", "error");
  const { id: oid, ...rest } = p.data!;
  await db.from("orders").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", oid);
  await logActivity(db, user, "order.shipping", "order", oid, rest);
  revalidatePath(`/admin/orders/${oid}`);
  back(`/admin/orders/${oid}`, "Saved.");
}
