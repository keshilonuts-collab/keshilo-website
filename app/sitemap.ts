import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { getBlogPosts } from "@/lib/content";
import { CATEGORIES } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const pages = ["", "/shop", "/about", "/contact", "/track", "/bulk-order", ...["shipping", "refund", "cancellation", "privacy", "terms"].map((p) => `/policies/${p}`)];
  const [products, posts] = await Promise.all([getProducts(), getBlogPosts(200)]);
  const now = new Date();
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...CATEGORIES.map((c) => ({ url: `${base}/category/${c}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...(posts.length ? [{ url: `${base}/blog`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.5 }] : []),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: new Date(p.published_at ?? p.created_at), changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
