import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  const base = SITE_URL;
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/checkout", "/order/", "/wishlist", "/api/"] }], sitemap: `${base}/sitemap.xml` };
}
