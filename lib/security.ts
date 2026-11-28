import "server-only";
import { headers } from "next/headers";
import { adminClient } from "./supabase/server";

/** Best-effort client IP (Vercel sets x-forwarded-for). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  // Vercel sets x-real-ip / x-forwarded-for itself (clients cannot override them there).
  return (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim().slice(0, 64);
}

const memory = new Map<string, { start: number; hits: number }>();

/**
 * Fixed-window rate limit. Uses the database when connected (works across
 * serverless instances), otherwise an in-memory fallback.
 * Returns true when the request is allowed.
 */
export async function rateLimit(bucket: string, max: number, windowSeconds: number): Promise<boolean> {
  const key = `${bucket}:${await clientIp()}`;
  const db = adminClient();
  if (db) {
    const { data, error } = await db.rpc("rate_limit_hit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
    if (!error) return data === true;
  }
  const now = Date.now();
  const cur = memory.get(key);
  if (!cur || now - cur.start > windowSeconds * 1000) {
    memory.set(key, { start: now, hits: 1 });
    return true;
  }
  cur.hits += 1;
  return cur.hits <= max;
}

/**
 * Reads a JSON body with a hard size cap (default 16 KB) so oversized
 * requests are rejected before parsing/validation. Returns null if too big or invalid.
 */
export async function readJson(req: Request, maxBytes = 16_384): Promise<unknown | null> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return null;
  const text = await req.text().catch(() => "");
  if (!text || text.length > maxBytes) return null;
  try { return JSON.parse(text); } catch { return null; }
}
