"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin } from "@/lib/admin";

const P = "/admin/reviews";
const done = () => revalidatePath("/", "layout");

export async function reviewAction(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.string().uuid().parse(form.get("id"));
  const op = String(form.get("op"));
  if (op === "delete") await db.from("reviews").delete().eq("id", id);
  else if (op === "approved" || op === "hidden" || op === "pending") await db.from("reviews").update({ status: op }).eq("id", id);
  else back(P, "Unknown action", "error");
  await logActivity(db, user, `review.${op}`, "review", id);
  done();
  back(`${P}?status=${String(form.get("tab") || "pending")}`, op === "approved" ? "Review approved — it's live." : "Saved.");
}

/** For genuine reviews received elsewhere (WhatsApp, in person). Marked as added by admin. */
export async function addReview(form: FormData) {
  const { db, user } = await requireAdmin();
  const p = z.object({
    product_id: z.string().uuid(), name: z.string().trim().min(2).max(60), rating: z.coerce.number().int().min(1).max(5), body: z.string().trim().min(5).max(1000),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) back(P, "Fill in product, name, rating and the review text.", "error");
  if (form.get("genuine") !== "on") back(P, "Please confirm this is a real customer's review.", "error");
  await db.from("reviews").insert({ ...p.data!, status: "approved", source: "admin" });
  await logActivity(db, user, "review.add", "review", "", { name: p.data!.name });
  done();
  back(`${P}?status=approved`, "Review added.");
}
