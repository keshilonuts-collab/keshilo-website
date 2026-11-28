import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sbFetch } from "@/lib/supabase/env";

// Old Vercel address -> the real domain, so visitors and Google always land on keshilonuts.in.
// Only the main production alias; preview deployment URLs keep working.
const OLD_HOSTS = new Set(["keshilo-website.vercel.app"]);
const MAIN_ORIGIN = "https://www.keshilonuts.in";
const SESSION_PATHS = /^\/(account|admin|checkout|api\/checkout|product)(\/|$)/;

// Keeps the Supabase login session fresh. Does nothing until Supabase is configured.
export async function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase();
  if (OLD_HOSTS.has(host)) {
    return NextResponse.redirect(new URL(req.nextUrl.pathname + req.nextUrl.search, MAIN_ORIGIN), 308);
  }
  if (!SESSION_PATHS.test(req.nextUrl.pathname)) return NextResponse.next();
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
