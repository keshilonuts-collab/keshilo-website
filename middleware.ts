import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sbFetch } from "@/lib/supabase/env";
import { PREVIEW_COOKIE, isSiteLive, validPreview } from "@/lib/site-switch";

// Old Vercel address -> the real domain, so visitors and Google always land on keshilonuts.in.
// Only the main production alias; preview deployment URLs keep working.
const OLD_HOSTS = new Set(["keshilo-website.vercel.app"]);
const MAIN_ORIGIN = "https://www.keshilonuts.in";
const SESSION_PATHS = /^\/(account|admin|checkout|api\/checkout|product)(\/|$)/;
// Still reachable while the website is switched off: the admin panel, sign-in (so the owner can
// switch it back on), the offline page itself, and the Razorpay webhook (payments already made).
const ALWAYS_OPEN = /^\/(admin|account|offline|api\/razorpay\/webhook|api\/preview-exit|robots\.txt|sitemap\.xml)(\/|$)/;

// Who is an admin, cached briefly per server instance (role changes apply within a minute).
const roleCache = new Map<string, { admin: boolean; at: number }>();
async function isAdmin(userId: string): Promise<boolean> {
  const hit = roleCache.get(userId);
  if (hit && Date.now() - hit.at < 60_000) return hit.admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return false;
  try {
    const headers: Record<string, string> = { apikey: key };
    if (!key.startsWith("sb_")) headers.Authorization = `Bearer ${key}`;
    const r = await fetch(`${url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=role`, { headers, cache: "no-store", signal: AbortSignal.timeout(3000) });
    const rows = r.ok ? ((await r.json()) as Array<{ role?: string }>) : [];
    const admin = rows[0]?.role === "admin";
    roleCache.set(userId, { admin, at: Date.now() });
    if (roleCache.size > 500) roleCache.clear();
    return admin;
  } catch {
    return false; // fail closed: never show the admin panel when its owner can't be confirmed
  }
}

// Keeps the Supabase login session fresh. Does nothing until Supabase is configured.
export async function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase();
  if (OLD_HOSTS.has(host)) {
    return NextResponse.redirect(new URL(req.nextUrl.pathname + req.nextUrl.search, MAIN_ORIGIN), 308);
  }
  // Website switched off in Admin → Settings: visitors get the offline screen, order APIs refuse.
  const path = req.nextUrl.pathname;
  if (!ALWAYS_OPEN.test(path) && !(await isSiteLive()) && !(await validPreview(req.cookies.get(PREVIEW_COOKIE)?.value))) {
    if (path.startsWith("/api/")) {
      return NextResponse.json({ error: "The store is closed right now. Please try again later." }, { status: 503, headers: { "Retry-After": "3600" } });
    }
    const res = NextResponse.rewrite(new URL("/offline", req.url), { status: 503 });
    res.headers.set("Retry-After", "3600");
    res.headers.set("X-Robots-Tag", "noindex");
    return res;
  }
  if (!SESSION_PATHS.test(path)) return NextResponse.next();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request: req });
  if (!url || !key) return res;

  const sb = createServerClient(url, key, {
    global: { fetch: sbFetch },
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await sb.auth.getUser();

  // Admin panel is for the owner only. Everyone else gets a plain 404 from here, before any admin
  // page runs, so nothing about the panel (not even its HTML) ever reaches them.
  if (path.startsWith("/admin") && !(user && (await isAdmin(user.id)))) {
    return NextResponse.rewrite(new URL("/denied", req.url), { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  }
  return res;
}

// Runs on pages, not on static files / images / videos.
export const config = { matcher: ["/((?!_next/static|_next/image|favicon|icon|apple-icon|brand/|images/|video/|.*\\.(?:png|jpg|jpeg|webp|svg|mp4|ico|txt|xml)$).*)"] };
