"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { addressSchema, phoneRe } from "@/lib/checkout-schema";
import { serverClient } from "@/lib/supabase/server";

async function session() {
  const sb = await serverClient();
  if (!sb) redirect("/account");
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/account");
  return { sb, user: data.user };
}

export async function saveAddress(form: FormData) {
  const { sb, user } = await session();
  const parsed = addressSchema.extend({ label: z.string().trim().min(1).max(20), id: z.string().uuid().optional().or(z.literal("")), is_default: z.string().optional() }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`/account/addresses?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Check the address")}`);
  const { id, is_default, ...a } = parsed.data;
  const makeDefault = is_default === "on";
  if (makeDefault) await sb.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  // RLS ensures a user can only write their own rows.
  if (id) await sb.from("addresses").update({ ...a, is_default: makeDefault }).eq("id", id);
  else await sb.from("addresses").insert({ ...a, user_id: user.id, is_default: makeDefault });
  revalidatePath("/account/addresses");
  redirect("/account/addresses?ok=1");
}

export async function deleteAddress(form: FormData) {
  const { sb } = await session();
  const id = z.string().uuid().safeParse(form.get("id"));
  if (id.success) await sb.from("addresses").delete().eq("id", id.data);
  revalidatePath("/account/addresses");
}

export async function saveProfile(form: FormData) {
  const { sb, user } = await session();
  const parsed = z.object({
    full_name: z.string().trim().min(2).max(80),
    phone: z.union([z.literal(""), z.string().trim().regex(phoneRe)]),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/account/profile?error=1");
  await sb.from("profiles").update(parsed.data).eq("id", user.id);
  revalidatePath("/account");
  redirect("/account/profile?ok=1");
}
