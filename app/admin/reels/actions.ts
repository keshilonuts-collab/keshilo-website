"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, mirrorRemoteImage, requireAdmin, safeUrl, uploadImage } from "@/lib/admin";

const P = "/admin/reels";
const done = () => { revalidatePath("/"); revalidatePath(P); };

export async function addPost(form: FormData) {
  const { db, user } = await requireAdmin();
  let cover: string | null = null;
  try { cover = (await uploadImage(db, form.get("cover"), "reels")) ?? (safeUrl(form.get("cover_url")) || null); }
  catch (e) { back(P, (e as Error).message, "error"); }
  const permalink = safeUrl(form.get("permalink"));
  if (!cover) back(P, "Add a cover image (upload or link).", "error");
  if (permalink && !/^https:\/\/(www\.)?instagram\.com\//.test(permalink)) back(P, "Post link must be an instagram.com link.", "error");
  const p = z.object({ kind: z.enum(["reel", "post", "promo"]), caption: z.string().trim().max(500), sort: z.coerce.number().int().min(0).max(99) }).safeParse(Object.fromEntries(form));
  if (!p.success) back(P, "Check the form.", "error");
  const { data } = await db.from("instagram_posts").insert({ ...p.data!, cover_url: cover, media_url: cover, permalink, featured: form.get("featured") === "on" }).select("id").single();
  await logActivity(db, user, "reel.create", "instagram_post", data?.id ?? "");
  done();
  back(P, "Added to the homepage reels.");
}

export async function postAction(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.string().uuid().parse(form.get("id"));
  const op = String(form.get("op"));
  const updates: Record<string, Record<string, boolean>> = { feature: { featured: true }, unfeature: { featured: false }, hide: { hidden: true }, show: { hidden: false } };
  if (op === "delete") await db.from("instagram_posts").delete().eq("id", id);
  else if (updates[op]) await db.from("instagram_posts").update(updates[op]).eq("id", id);
  else back(P, "Unknown action", "error");
  await logActivity(db, user, `reel.${op}`, "instagram_post", id);
  done();
  back(P, "Saved.");
}

export async function linkProducts(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.string().uuid().parse(form.get("id"));
  const ids = form.getAll("product").map(String).filter((x) => /^[0-9a-f-]{36}$/.test(x)).slice(0, 6);
  await db.from("product_social_links").delete().eq("post_id", id);
  if (ids.length) await db.from("product_social_links").insert(ids.map((product_id) => ({ post_id: id, product_id })));
  await logActivity(db, user, "reel.link_products", "instagram_post", id, { products: ids.length });
  done();
  back(P, ids.length ? `Linked ${ids.length} product(s) — shows in “Shop the Look”.` : "Product links removed.");
}

/**
 * Imports recent media with the official Instagram Graph API.
 * Needs INSTAGRAM_ACCESS_TOKEN (server-only env var) from a Business/Creator account.
 */
export async function refreshInstagram() {
  const { db, user } = await requireAdmin();
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) back(P, "Instagram is not connected. Add INSTAGRAM_ACCESS_TOKEN (see README) or add posts by hand below.", "error");
  type M = { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string; timestamp: string };
  let items: M[] = [];
  try {
    const res = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=18&access_token=${encodeURIComponent(token!)}`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    items = ((await res.json()) as { data?: M[] }).data ?? [];
  } catch { back(P, "Instagram did not respond. The token may have expired (they last 60 days): make a new one and update INSTAGRAM_ACCESS_TOKEN in Vercel.", "error"); }
  const picked = items.filter((m) => m.permalink && (m.thumbnail_url || m.media_url));
  // Save each cover into our own storage, because Instagram's image links stop working after a few days.
  const rows = await Promise.all(picked.map(async (m) => {
    const cover = m.media_type === "VIDEO" ? m.thumbnail_url ?? "" : m.media_url ?? "";
    return {
      ig_id: m.id, kind: m.media_type === "VIDEO" ? "reel" : "post", caption: (m.caption ?? "").slice(0, 500),
      media_url: m.media_type === "VIDEO" ? "" : m.media_url ?? "", cover_url: cover ? await mirrorRemoteImage(db, cover, m.id) : "", permalink: m.permalink, posted_at: m.timestamp,
    };
  }));
  // Upsert keeps your featured/hidden choices (only media fields are updated).
  if (rows.length) await db.from("instagram_posts").upsert(rows, { onConflict: "ig_id" });
  await logActivity(db, user, "reel.refresh", "instagram_post", "", { count: rows.length });
  done();
  back(P, `Imported ${rows.length} post(s) from Instagram.`);
}
