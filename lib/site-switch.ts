/**
 * Website on/off switch, checked on the server for every page and API call (middleware), so a
 * switched-off shop is really closed: pages are replaced by the offline screen and order APIs
 * refuse requests. Works on the Edge runtime (only fetch + Web Crypto).
 */
export const PREVIEW_COOKIE = "keshilo_preview";

const TTL_MS = 15_000;
let cache: { live: boolean; at: number } | null = null;

/** Reads store_settings.site_live with the server key; cached ~15 s per server instance. Fails open. */
export async function isSiteLive(): Promise<boolean> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.live;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return true;
  try {
    const headers: Record<string, string> = { apikey: key };
    if (!key.startsWith("sb_")) headers.Authorization = `Bearer ${key}`; // legacy JWT keys
    const res = await fetch(`${url}/rest/v1/store_settings?id=eq.1&select=site_live`, { headers, cache: "no-store", signal: AbortSignal.timeout(2500) });
    if (!res.ok) return remember(true); // e.g. column not added yet → treat as live
    const rows = (await res.json()) as Array<{ site_live?: boolean }>;
    return remember(rows[0]?.site_live !== false);
  } catch {
    return cache?.live ?? true; // a slow database must never take the shop down
  }
}
function remember(live: boolean) { cache = { live, at: Date.now() }; return live; }

const enc = new TextEncoder();
async function hmac(data: string): Promise<string> {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const k = await crypto.subtle.importKey("raw", enc.encode(`preview:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Signed "let this browser see the shop while it is off" token: `<expiry>.<signature>`. */
export async function makePreviewToken(hours = 24): Promise<string> {
  const exp = String(Date.now() + hours * 3600_000);
  return `${exp}.${await hmac(exp)}`;
}

export async function validPreview(token: string | undefined): Promise<boolean> {
  if (!token || !process.env.SUPABASE_SERVICE_ROLE_KEY) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  const good = await hmac(exp);
  if (good.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < good.length; i++) diff |= good.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}
