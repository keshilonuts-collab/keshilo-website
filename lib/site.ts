/**
 * The one public address of the store, used for canonical tags, the sitemap, robots.txt and
 * structured data. A leftover *.vercel.app or localhost value in NEXT_PUBLIC_SITE_URL is ignored
 * in production so Google is never pointed at an address that redirects.
 */
const PRODUCTION_URL = "https://www.keshilonuts.in";

function pick(): string {
  const env = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  const isProd = process.env.VERCEL_ENV === "production" || (process.env.NODE_ENV === "production" && !!process.env.VERCEL);
  if (isProd && (!env || /vercel\.app|localhost/.test(env))) return PRODUCTION_URL;
  return env || (process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000");
}

export const SITE_URL = pick();
export const abs = (path = "/") => `${SITE_URL}${path === "/" ? "" : path}`;
