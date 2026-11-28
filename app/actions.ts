"use server";
import { z } from "zod";
import { rateLimit } from "@/lib/security";
import { getSettings } from "@/lib/settings";
import { adminClient } from "@/lib/supabase/server";

type State = { ok: boolean; message: string };

export async function subscribe(_: State, form: FormData): Promise<State> {
  const s = await getSettings();
  const db = adminClient();
  if (!s.newsletterEnabled || !db) return { ok: false, message: "Newsletter is not open yet." };
  if (!(await rateLimit("newsletter", 5, 3600))) return { ok: false, message: "Too many attempts. Try later." };
  const email = z.string().trim().toLowerCase().email().max(120).safeParse(form.get("email"));
  if (!email.success) return { ok: false, message: "Enter a valid email." };
  await db.from("newsletter_subscribers").upsert({ email: email.data }, { onConflict: "email", ignoreDuplicates: true });
  return { ok: true, message: "Thank you! You're subscribed." };
}
