"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin, safeUrl, uploadImage } from "@/lib/admin";

const P = "/admin/blog";
const done = (slug?: string) => { revalidatePath("/blog"); revalidatePath("/"); if (slug) revalidatePath(`/blog/${slug}`); };

const schema = z.object({
  title: z.string().trim().min(3, "Title is too short").max(160),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and dashes").max(100),
  excerpt: z.string().trim().max(300),
  body: z.string().trim().max(30000),
});

export async function savePost(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = form.get("id") ? z.string().uuid().parse(form.get("id")) : null;
  const ret = id ? `${P}?edit=${id}` : `${P}?new=1`;
  const p = schema.safeParse(Object.fromEntries(form));
  if (!p.success) back(ret, p.error.issues[0]?.message ?? "Check the form", "error");
  let cover: string | null = null;
  try { cover = (await uploadImage(db, form.get("cover"), "blog")) ?? (safeUrl(form.get("cover_url")) || null); }
  catch (e) { back(ret, (e as Error).message, "error"); }
  const published = form.get("published") === "on";
  const row = { ...p.data!, ...(cover !== null ? { cover_url: cover } : {}), published, updated_at: new Date().toISOString() };
  if (id) {
    const { data: before } = await db.from("blog_posts").select("published_at").eq("id", id).single();
    const { error } = await db.from("blog_posts").update({ ...row, published_at: published ? before?.published_at ?? new Date().toISOString() : before?.published_at ?? null }).eq("id", id);
    if (error) back(ret, error.code === "23505" ? "That slug is already used." : "Could not save the post.", "error");
    await logActivity(db, user, "blog.update", "blog_post", id, { title: p.data!.title, published });
  } else {
    const { data, error } = await db.from("blog_posts").insert({ ...row, published_at: published ? new Date().toISOString() : null }).select("id").single();
    if (error) back(ret, error.code === "23505" ? "That slug is already used." : error.message.includes("blog_posts") ? "Run supabase/migrations/002_store_upgrade.sql first." : "Could not create the post.", "error");
    await logActivity(db, user, "blog.create", "blog_post", data!.id, { title: p.data!.title, published });
  }
  done(p.data!.slug);
  back(P, published ? "Post saved and published." : "Draft saved.");
}

export async function deletePost(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.string().uuid().parse(form.get("id"));
  await db.from("blog_posts").delete().eq("id", id);
  await logActivity(db, user, "blog.delete", "blog_post", id);
  done();
  back(P, "Post deleted.");
}
