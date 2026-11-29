"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin, safeUrl, toPaise, uploadImage } from "@/lib/admin";
import { CATEGORIES, COLLECTIONS, NEEDS } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { SIZES, skuFor } from "@/lib/seed";

const uuid = z.string().uuid();
const refresh = () => revalidatePath("/", "layout");
const migrationHint = (m?: string) => (m && /collections|needs|is_new|category_check/.test(m) ? "Run supabase/migrations/002_store_upgrade.sql in Supabase first." : "");

const details = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and dashes only").max(80),
  category: z.enum(CATEGORIES),
  short: z.string().trim().max(160),
  description: z.string().trim().max(4000),
  ingredients: z.string().trim().max(2000),
  nutrition: z.string().trim().max(3000),
  allergens: z.string().trim().max(1000),
  storage_info: z.string().trim().max(1000),
  sort: z.coerce.number().int().min(0).max(999),
});
const flags = (f: FormData) => ({
  featured: f.get("featured") === "on", bestseller: f.get("bestseller") === "on", active: f.get("active") === "on", is_new: f.get("is_new") === "on",
  collections: f.getAll("collections").map(String).filter((c) => c in COLLECTIONS),
  needs: f.getAll("needs").map(String).filter((n) => n in NEEDS),
});

export async function createProduct(form: FormData) {
  const { db, user } = await requireAdmin();
  const p = details.safeParse(Object.fromEntries(form));
  if (!p.success) back("/admin/products/new", p.error.issues[0]?.message ?? "Check the form", "error");
  const m = CATEGORY_META[p.data!.category];
  const { data, error } = await db.from("products").insert({ ...p.data!, ...flags(form), image: m.image, images: [m.image, m.pouch], accent: m.color }).select("id").single();
  if (error || !data) back("/admin/products/new", error?.code === "23505" ? "That slug is already used." : migrationHint(error?.message) || "Could not create product.", "error");
  // Default pack sizes (no price, no stock — fill them in next).
  if (form.get("default_sizes") === "on") {
    const base = p.data!.slug.replace(/^premium-/, "").slice(0, 3).toUpperCase();
    await db.from("product_variants").insert(SIZES.map((label, i) => ({
      product_id: data!.id, label, sort: i, stock: 0, active: true,
      sku: p.data!.slug === `premium-${p.data!.category}` ? skuFor(p.data!.category, label) : `KN-${base}-${label.replace(/\s/g, "").toUpperCase()}-${data!.id.slice(0, 4).toUpperCase()}`,
    })));
  }
  await logActivity(db, user, "product.create", "product", data!.id, { name: p.data!.name });
  refresh();
  back(`/admin/products/${data!.id}`, "Product created. Now add prices and stock.");
}

export async function updateProduct(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = uuid.parse(form.get("id"));
  const p = details.safeParse(Object.fromEntries(form));
  if (!p.success) back(`/admin/products/${id}`, p.error.issues[0]?.message ?? "Check the form", "error");
  const accent = /^#[0-9a-fA-F]{6}$/.test(String(form.get("accent"))) ? String(form.get("accent")) : CATEGORY_META[p.data!.category].color;
  const { error } = await db.from("products").update({ ...p.data!, ...flags(form), accent, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) back(`/admin/products/${id}`, error.code === "23505" ? "That slug is already used." : migrationHint(error.message) || "Could not save.", "error");
  await logActivity(db, user, "product.update", "product", id, { name: p.data!.name, ...flags(form) });
  refresh();
  back(`/admin/products/${id}`, "Product saved.");
}

export async function addImage(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = uuid.parse(form.get("id"));
  let url: string | null = null;
  try { url = (await uploadImage(db, form.get("file"), "products")) ?? (safeUrl(form.get("url")) || null); }
  catch (e) { back(`/admin/products/${id}`, (e as Error).message, "error"); }
  if (!url) back(`/admin/products/${id}`, "Choose an image file or paste an https link.", "error");
  const { data: p } = await db.from("products").select("images,image").eq("id", id).single();
  const images = [...(p?.images ?? []), url!].slice(0, 10);
  await db.from("products").update({ images, image: p?.image || url }).eq("id", id);
  await logActivity(db, user, "product.image_add", "product", id, { url });
  refresh();
  back(`/admin/products/${id}`, "Image added.");
}

export async function imageAction(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = uuid.parse(form.get("id"));
  const url = String(form.get("url"));
  const op = String(form.get("op"));
  const { data: p } = await db.from("products").select("images,image").eq("id", id).single();
  let images: string[] = p?.images ?? [];
  if (!images.includes(url)) back(`/admin/products/${id}`, "Image not found.", "error");
  if (op === "main") images = [url, ...images.filter((x) => x !== url)];
  if (op === "remove") images = images.filter((x) => x !== url);
  await db.from("products").update({ images, image: images[0] ?? "" }).eq("id", id);
  await logActivity(db, user, `product.image_${op}`, "product", id, { url });
  refresh();
  back(`/admin/products/${id}`, op === "main" ? "Main image set." : "Image removed.");
}

const variantSchema = z.object({
  label: z.string().trim().min(1).max(20),
  sku: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,40}$/, "SKU: capital letters, numbers and dashes"),
  sort: z.coerce.number().int().min(0).max(99),
});

export async function saveVariant(form: FormData) {
  const { db, user } = await requireAdmin();
  const productId = uuid.parse(form.get("product_id"));
  const vid = form.get("variant_id") ? uuid.parse(form.get("variant_id")) : null;
  const to = String(form.get("return") || `/admin/products/${productId}`);
  const ret = to.startsWith("/admin/") ? to : `/admin/products/${productId}`;
  const v = variantSchema.safeParse(Object.fromEntries(form));
  if (!v.success) back(ret, v.error.issues[0]?.message ?? "Check the pack size", "error");
  const price = toPaise(form.get("price")); const mrp = toPaise(form.get("mrp"));
  if (Number.isNaN(price) || Number.isNaN(mrp)) back(ret, "Price and MRP must be numbers in rupees, e.g. 189 or 189.50", "error");
  if (price !== null && price <= 0) back(ret, "Price must be more than 0.", "error");
  if (mrp !== null && price !== null && mrp < price) back(ret, "MRP cannot be lower than the selling price.", "error");
  const stock = z.coerce.number().int().min(0).max(100000).safeParse(form.get("stock") || 0);
  if (!stock.success) back(ret, "Stock must be a whole number.", "error");
  const row = { ...v.data!, price_paise: price, mrp_paise: mrp, active: form.get("active") === "on", updated_at: new Date().toISOString() };

  if (vid) {
    const { data: before } = await db.from("product_variants").select("stock,price_paise,mrp_paise").eq("id", vid).single();
    const { error } = await db.from("product_variants").update({ ...row, stock: stock.data! }).eq("id", vid).eq("product_id", productId);
    if (error) back(ret, error.code === "23505" ? "That SKU is already used." : "Could not save: " + error.message, "error");
    if (before && before.stock !== stock.data) {
      await db.from("inventory_transactions").insert({ variant_id: vid, sku: v.data!.sku, delta: stock.data! - before.stock, reason: "correction", note: "Edited in admin", actor: user.id });
    }
    await logActivity(db, user, "variant.update", "variant", vid, { sku: v.data!.sku, price, mrp, stock: stock.data, before });
  } else {
    const { data, error } = await db.from("product_variants").insert({ ...row, product_id: productId, stock: stock.data! }).select("id").single();
    if (error) back(ret, error.code === "23505" ? "That SKU is already used." : "Could not add: " + error.message, "error");
    if (stock.data) await db.from("inventory_transactions").insert({ variant_id: data!.id, sku: v.data!.sku, delta: stock.data, reason: "restock", note: "Initial stock", actor: user.id });
    await logActivity(db, user, "variant.create", "variant", data!.id, { sku: v.data!.sku, price, stock: stock.data });
  }
  refresh();
  back(ret, `${v.data!.label} saved.`);
}

/**
 * Saves many pack sizes in one go (product page and Inventory page), so typing several prices
 * and pressing one Save keeps them all. Fields are named `<field>_<variantId>`; `ids` lists the rows.
 * Everything is checked first and nothing is saved if any row is wrong.
 */
export async function saveVariantsBulk(form: FormData) {
  const { db, user } = await requireAdmin();
  const to = String(form.get("return") || "/admin/inventory");
  const ret = to.startsWith("/admin/") ? to : "/admin/inventory";
  const ids = form.getAll("ids").map(String).filter((id) => uuid.safeParse(id).success).slice(0, 500);
  if (!ids.length) back(ret, "Nothing to save.", "error");

  const { data: beforeRows } = await db.from("product_variants").select("id,product_id,label,sku,sort,price_paise,mrp_paise,stock,active").in("id", ids);
  const before = new Map((beforeRows ?? []).map((r) => [r.id as string, r]));

  type Row = { id: string; product_id: string; label: string; sku: string; sort: number; price_paise: number | null; mrp_paise: number | null; stock: number; active: boolean };
  const rows: Row[] = [];
  for (const id of ids) {
    const old = before.get(id);
    if (!old) continue;
    const get = (k: string) => form.get(`${k}_${id}`);
    const name = String(get("label") ?? old.label);
    const v = variantSchema.safeParse({ label: get("label") ?? old.label, sku: get("sku") ?? old.sku, sort: get("sort") ?? old.sort });
    if (!v.success) back(ret, `${name}: ${v.error.issues[0]?.message ?? "check this pack size"}`, "error");
    const price = toPaise(get("price")); const mrp = toPaise(get("mrp"));
    if (Number.isNaN(price) || Number.isNaN(mrp)) back(ret, `${old.sku}: price and MRP must be numbers in rupees, e.g. 189 or 189.50`, "error");
    if (price !== null && price <= 0) back(ret, `${old.sku}: price must be more than 0.`, "error");
    if (mrp !== null && price !== null && mrp < price) back(ret, `${old.sku}: MRP cannot be lower than the selling price.`, "error");
    const stock = z.coerce.number().int().min(0).max(100000).safeParse(get("stock") || 0);
    if (!stock.success) back(ret, `${old.sku}: stock must be a whole number.`, "error");
    rows.push({ id, product_id: old.product_id as string, ...v.data!, price_paise: price, mrp_paise: mrp, stock: stock.data!, active: get("active") === "on" });
  }

  let changed = 0;
  for (const r of rows) {
    const old = before.get(r.id)!;
    const same = old.label === r.label && old.sku === r.sku && old.sort === r.sort && old.price_paise === r.price_paise && old.mrp_paise === r.mrp_paise && old.stock === r.stock && old.active === r.active;
    if (same) continue;
    const { id, product_id, ...fields } = r;
    const { error } = await db.from("product_variants").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id).eq("product_id", product_id);
    if (error) back(ret, error.code === "23505" ? `SKU ${r.sku} is already used.` : `Could not save ${r.sku}: ${error.message}` + (changed ? ` (${changed} saved before this)` : ""), "error");
    if (old.stock !== r.stock) {
      await db.from("inventory_transactions").insert({ variant_id: id, sku: r.sku, delta: r.stock - (old.stock as number), reason: "correction", note: "Edited in admin", actor: user.id });
    }
    await logActivity(db, user, "variant.update", "variant", id, { sku: r.sku, price: r.price_paise, mrp: r.mrp_paise, stock: r.stock, before: old });
    changed++;
  }
  refresh();
  back(ret, changed ? `Saved ${changed} pack size${changed === 1 ? "" : "s"}.` : "No changes to save.");
}

export async function deleteVariant(form: FormData) {
  const { db, user } = await requireAdmin();
  const productId = uuid.parse(form.get("product_id"));
  const vid = uuid.parse(form.get("variant_id"));
  // Past orders keep their own snapshot, so deleting a pack size is safe; deactivating is usually better.
  await db.from("product_variants").delete().eq("id", vid).eq("product_id", productId);
  await logActivity(db, user, "variant.delete", "variant", vid);
  refresh();
  back(`/admin/products/${productId}`, "Pack size deleted.");
}

export async function adjustStock(form: FormData) {
  const { db, user } = await requireAdmin();
  const p = z.object({
    variant_id: uuid,
    delta: z.coerce.number().int().min(-100000).max(100000).refine((n) => n !== 0, "Enter a number other than 0"),
    reason: z.enum(["restock", "manual", "correction"]),
    note: z.string().trim().max(200).optional().default(""),
    return: z.string().startsWith("/admin/"),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) back(String(form.get("return") || "/admin/inventory"), p.error.issues[0]?.message ?? "Check the stock change", "error");
  const { data: v } = await db.from("product_variants").select("sku,stock").eq("id", p.data!.variant_id).single();
  if (!v) back(p.data!.return, "Pack size not found.", "error");
  const next = Math.max(0, v!.stock + p.data!.delta);
  await db.from("product_variants").update({ stock: next, updated_at: new Date().toISOString() }).eq("id", p.data!.variant_id);
  await db.from("inventory_transactions").insert({ variant_id: p.data!.variant_id, sku: v!.sku, delta: next - v!.stock, reason: p.data!.reason, note: p.data!.note, actor: user.id });
  await logActivity(db, user, "stock.adjust", "variant", p.data!.variant_id, { sku: v!.sku, from: v!.stock, to: next, reason: p.data!.reason });
  refresh();
  back(p.data!.return, `${v!.sku}: stock ${v!.stock} → ${next}`);
}
