import { cache } from "react";
import "server-only";
import crypto from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { adminClient, currentUser } from "./supabase/server";

/**
 * Every admin server action starts with this. It re-checks, on the server,
 * that the caller is signed in AND has role = 'admin' in profiles.
 * (Hiding the admin UI is not security; this check is.)
 */
export async function requireAdmin() {
  const user = await currentUser();
  const db = adminClient();
  if (!user || !db) redirect("/account?next=/admin");
  const { data } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role !== "admin") redirect("/");
  return { db, user };
}

/**
 * Guard for admin PAGES (second lock after the middleware). Next.js renders a page in parallel
 * with its layout, so a check in the layout alone does not stop the page's data from being sent.
 * Every admin page calls this first; anyone who is not the owner gets a 404.
 */
export const assertAdminPage = cache(async () => {
  const user = await currentUser();
  const db = adminClient();
  if (!user || !db) notFound();
  const { data } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role !== "admin") notFound();
  return { db, user };
});

type Db = NonNullable<ReturnType<typeof adminClient>>;

export async function logActivity(db: Db, user: { id: string; email?: string | null }, action: string, entity: string, entityId = "", details: Record<string, unknown> = {}) {
  await db.from("activity_logs").insert({ actor: user.id, actor_email: user.email ?? "", action, entity, entity_id: entityId, details });
}

/** Rupees text ("189", "189.50") -> paise. Empty -> null. Invalid -> NaN. */
export function toPaise(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim().replace(/[₹,\s]/g, "");
  if (!s) return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return NaN;
  return Math.round(Number(s) * 100);
}

const IMAGE_TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
  "image/avif": { ext: "avif", magic: (b) => b.subarray(4, 12).toString("ascii").startsWith("ftypavi") },
};
export const MAX_UPLOAD = 5 * 1024 * 1024;

/**
 * Validates and uploads an image to the public "media" bucket.
 * Checks declared type, real file signature (magic bytes) and size; the stored
 * name is random so users can't overwrite files or inject paths.
 */
export async function compressImage(buf: Buffer): Promise<Buffer | null> {
  try {
    const sharp = (await import("sharp")).default;
    const out = await sharp(buf, { limitInputPixels: 40_000_000 }).rotate().resize({ width: 1800, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    return out.length < buf.length ? out : null;
  } catch {
    return null; // keep the original if compression isn't available
  }
}

export async function uploadImage(db: Db, file: FormDataEntryValue | null, folder: "products" | "banners" | "reels" | "blog" | "site"): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_UPLOAD) throw new Error("Image is larger than 5 MB.");
  const t = IMAGE_TYPES[file.type];
  if (!t) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed.");
  const buf = Buffer.from(await file.arrayBuffer());
  if (!t.magic(buf)) throw new Error("This file is not a valid image.");
  // Compress before storing: max 1800 px wide, WebP, metadata (GPS etc.) stripped.
  const small = await compressImage(buf);
  const ext = small ? "webp" : t.ext;
  const path = `${folder}/${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from("media").upload(path, small ?? buf, { contentType: small ? "image/webp" : file.type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error("Upload failed: " + error.message);
  return db.storage.from("media").getPublicUrl(path).data.publicUrl;
}

/** Only allow images we host (our /images or our Supabase bucket) or https URLs. */
export function safeUrl(v: FormDataEntryValue | null): string {
  const s = String(v ?? "").trim();
  if (!s) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try { const u = new URL(s); return u.protocol === "https:" ? u.toString() : ""; } catch { return ""; }
}

export const back = (path: string, msg: string, kind: "ok" | "error" = "ok") =>
  redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);

/**
 * Copies an image from Instagram's CDN into our storage bucket. Instagram image links expire after
 * a few days, so imported covers would go blank without this. Returns the original URL on failure.
 */
export async function mirrorRemoteImage(db: Db, url: string, name: string): Promise<string> {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !/(cdninstagram\.com|fbcdn\.net)$/.test(u.hostname)) return url;
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!res.ok) return url;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > MAX_UPLOAD) return url;
    const small = await compressImage(buf);
    const path = `reels/ig-${name.replace(/[^a-zA-Z0-9_-]/g, "")}.${small ? "webp" : "jpg"}`;
    const { error } = await db.storage.from("media").upload(path, small ?? buf, { contentType: small ? "image/webp" : "image/jpeg", cacheControl: "31536000", upsert: true });
    if (error) return url;
    return db.storage.from("media").getPublicUrl(path).data.publicUrl;
  } catch {
    return url;
  }
}
