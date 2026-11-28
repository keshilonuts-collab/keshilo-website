"use server";
import { z } from "zod";
import { phoneRe } from "@/lib/checkout-schema";
import { rateLimit } from "@/lib/security";
import { getSettings } from "@/lib/settings";
import { adminClient } from "@/lib/supabase/server";

export type BulkState = { ok: boolean; message: string };

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  company: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().regex(phoneRe, "Enter a valid 10-digit mobile number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(120)]).default(""),
  city: z.string().trim().max(60).optional().default(""),
  occasion: z.string().trim().max(60).optional().default(""),
  quantity: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(1000).optional().default(""),
});

export async function sendBulkEnquiry(_: BulkState, form: FormData): Promise<BulkState> {
  if (String(form.get("website") ?? "")) return { ok: true, message: "We’ll get back to you soon." }; // bot
  if (!(await rateLimit("bulk", 5, 3600))) return { ok: false, message: "Too many enquiries. Please try again later or WhatsApp us." };
  const p = schema.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, message: p.error.issues[0]?.message ?? "Please check the form." };
  const db = adminClient();
  const s = await getSettings();
  if (!db) return { ok: false, message: `Online enquiries open soon. Please WhatsApp us at ${s.phone}.` };
  // Customisation choices and date go into the message so no extra columns are needed.
  const allowed = new Set(["Names / date on box", "Company logo", "Message card", "Choose dry fruit mix", "Ribbon / colour theme", "No customisation"]);
  const custom = form.getAll("customise").map(String).filter((c) => allowed.has(c));
  const date = String(form.get("needed_by") ?? "");
  const extra = [
    custom.length ? `Customisation: ${custom.join(", ")}` : "",
    /^\d{4}-\d{2}-\d{2}$/.test(date) ? `Needed by: ${new Date(date + "T00:00:00").toLocaleDateString("en-IN", { dateStyle: "medium" })}` : "",
  ].filter(Boolean).join("\n");
  const message = [extra, p.data.message].filter(Boolean).join("\n\n").slice(0, 1500);
  const { error } = await db.from("bulk_enquiries").insert({ ...p.data, message });
  if (error) return { ok: false, message: `Could not send right now. Please WhatsApp us at ${s.phone}.` };
  return { ok: true, message: "Your enquiry reached our team. We’ll get back to you within 1–2 working days." };
}
