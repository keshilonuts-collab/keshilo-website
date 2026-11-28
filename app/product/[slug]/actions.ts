"use server";
import { z } from "zod";
import { rateLimit } from "@/lib/security";
import { adminClient, currentUser } from "@/lib/supabase/server";

type State = { ok: boolean; message: string };
const schema = z.object({
  productId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  name: z.string().trim().min(2).max(60),
  body: z.string().trim().min(5).max(1000),
});

export async function submitReview(_: State, form: FormData): Promise<State> {
  const user = await currentUser();
  const db = adminClient();
  if (!user || !db) return { ok: false, message: "Please sign in to write a review." };
  if (!(await rateLimit("review", 5, 3600))) return { ok: false, message: "Too many reviews. Try again later." };
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Please add a rating, your name and at least a few words." };
  const { productId, rating, name, body } = parsed.data;

  // Verified purchase: this user has a confirmed/delivered order containing this product.
  const { data: product } = await db.from("products").select("slug").eq("id", productId).eq("active", true).maybeSingle();
  if (!product) return { ok: false, message: "Product not found." };
  const { data: bought } = await db
    .from("order_items")
    .select("id, orders!inner(user_id,status)")
    .eq("product_slug", product.slug)
    .eq("orders.user_id", user.id)
    .in("orders.status", ["confirmed", "paid", "packed", "shipped", "delivered"])
    .limit(1);

  const { error } = await db.from("reviews").insert({ product_id: productId, user_id: user.id, name, rating, body, verified_purchase: Boolean(bought?.length) });
  if (error?.code === "23505") return { ok: false, message: "You have already reviewed this product." };
  if (error) return { ok: false, message: "Could not save your review. Please try again." };
  return { ok: true, message: "Thank you! Your review will appear after approval." };
}
