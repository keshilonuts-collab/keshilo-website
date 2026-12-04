"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { back, logActivity, requireAdmin, safeUrl, uploadImage } from "@/lib/admin";

const P = "/admin/banners";
const done = () => { revalidatePath("/"); revalidatePath(P); };

export async function createBanner(form: FormData) {
  const { db, user } = await requireAdmin();
  let desktop: string | null = null, mobile: string | null = null;
  try {
    desktop = (await uploadImage(db, form.get("desktop"), "banners")) ?? (safeUrl(form.get("desktop_url")) || null);
    mobile = (await uploadImage(db, form.get("mobile"), "banners")) ?? (safeUrl(form.get("mobile_url")) || null);
  } catch (e) { back(P, (e as Error).message, "error"); }
  if (!desktop) back(P, "A desktop image is required.", "error");
  const p = z.object({
    title: z.string().trim().max(80), subtitle: z.string().trim().max(120), cta_label: z.string().trim().max(30),
    cta_href: z.string().trim().regex(/^\/(?![\/\\])[A-Za-z0-9/_\-?=&%.]*$/, "Button link must be a page on this site, like /shop"), sort: z.coerce.number().int().min(0).max(99),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) back(P, p.error.issues[0]?.message ?? "Check the form", "error");
  const { data } = await db.from("banners").insert({ ...p.data!, image_desktop: desktop, image_mobile: mobile ?? "", active: true }).select("id").single();
  await logActivity(db, user, "banner.create", "banner", data?.id ?? "", { title: p.data!.title });
  done();
  back(P, "Banner added. It now replaces the default hero on the homepage.");
}

export async function bannerAction(form: FormData) {
  const { db, user } = await requireAdmin();
  const id = z.string().uuid().parse(form.get("id"));
  const op = String(form.get("op"));
  if (op === "delete") await db.from("banners").delete().eq("id", id);
  else if (op === "on" || op === "off") await db.from("banners").update({ active: op === "on" }).eq("id", id);
  else back(P, "Unknown action", "error");
  await logActivity(db, user, `banner.${op}`, "banner", id);
  done();
  back(P, "Saved.");
}
