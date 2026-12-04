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
const ALWAYS_OPEN = /^\/(admin|account|offline|api\/razorpay\/webhook|robots\.txt|sitemap\.xml)(\/|$)/;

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
  await sb.auth.getUser();
  return res;
}

// Runs on pages, not on static files / images / videos.
export const config = { matcher: ["/((?!_next/static|_next/image|favicon|icon|apple-icon|brand/|images/|video/|.*\\.(?:png|jpg|jpeg|webp|svg|mp4|ico|txt|xml)$).*)"] };
