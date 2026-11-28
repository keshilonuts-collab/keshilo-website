import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { getBlogPosts } from "@/lib/content";
import { CATEGORIES } from "@/lib/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pages = ["", "/shop", "/about", "/contact", "/track", "/blog", "/bulk-order", ...["shipping", "refund", "cancellation", "privacy", "terms"].map((p) => `/policies/${p}`)];
  const [products, posts] = await Promise.all([getProducts(), getBlogPosts(200)]);
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...CATEGORIES.map((c) => ({ url: `${base}/category/${c}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
