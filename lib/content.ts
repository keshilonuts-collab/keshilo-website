import "server-only";
import { cache } from "react";
import { adminClient } from "./supabase/server";

export type Banner = { id: string; title: string; subtitle: string; cta_label: string; cta_href: string; image_desktop: string; image_mobile: string };
export type Reel = { id: string; kind: string; media_url: string; cover_url: string; caption: string; permalink: string; featured: boolean; productSlugs: string[] };
export type Review = { id: string; name: string; rating: number; body: string; verified_purchase: boolean; created_at: string; product?: { slug: string; name: string } | null };

export const getBanners = cache(async (): Promise<Banner[]> => {
  const db = adminClient();
  if (!db) return [];
  const { data } = await db.from("banners").select("id,title,subtitle,cta_label,cta_href,image_desktop,image_mobile").eq("active", true).order("sort").limit(5);
  return (data as Banner[]) ?? [];
});

export const getReels = cache(async (): Promise<Reel[]> => {
  const db = adminClient();
  if (!db) return [];
  const { data } = await db
    .from("instagram_posts")
    .select("id,kind,media_url,cover_url,caption,permalink,featured,sort,posted_at,product_social_links(products(slug,active))")
    .eq("hidden", false)
    .order("featured", { ascending: false })
    .order("sort")
    .order("posted_at", { ascending: false, nullsFirst: false })
    .limit(12);
  type Row = Omit<Reel, "productSlugs"> & { product_social_links: Array<{ products: { slug: string; active: boolean } | null }> };
  return ((data as unknown as Row[]) ?? []).map(({ product_social_links, ...r }) => ({
    ...r,
    productSlugs: (product_social_links ?? []).flatMap((l) => (l.products?.active ? [l.products.slug] : [])),
  }));
});

export async function getApprovedReviews(opts: { productId?: string; limit?: number } = {}): Promise<Review[]> {
  const db = adminClient();
  if (!db) return [];
  let q = db.from("reviews").select("id,name,rating,body,verified_purchase,created_at,product:products(slug,name)").eq("status", "approved").order("created_at", { ascending: false }).limit(opts.limit ?? 12);
  if (opts.productId) q = q.eq("product_id", opts.productId);
  const { data } = await q;
  return (data as unknown as Review[]) ?? [];
}

export type BlogPost = { id: string; slug: string; title: string; excerpt: string; cover_url: string; body: string; published_at: string | null; created_at: string };

/** Published posts, newest first. Returns [] if the blog table doesn't exist yet. */
export const getBlogPosts = cache(async (limit = 30): Promise<BlogPost[]> => {
  const db = adminClient();
  if (!db) return [];
  const { data, error } = await db.from("blog_posts").select("id,slug,title,excerpt,cover_url,body,published_at,created_at").eq("published", true).order("published_at", { ascending: false, nullsFirst: false }).limit(limit);
  if (error) return [];
  return (data as BlogPost[]) ?? [];
});

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const db = adminClient();
  if (!db) return null;
  const { data } = await db.from("blog_posts").select("id,slug,title,excerpt,cover_url,body,published_at,created_at").eq("slug", slug).eq("published", true).maybeSingle();
  return (data as BlogPost) ?? null;
}
