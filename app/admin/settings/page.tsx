import { adminClient } from "@/lib/supabase/server";
import { razorpayConfigured, razorpayEnvStatus } from "@/lib/razorpay";
import { Check, Field, Flash, PageHead, Panel, TextArea } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { saveSettings } from "./actions";

export default async function Settings({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const db = adminClient()!;
  let { data: s } = await db.from("store_settings").select("*").eq("id", 1).maybeSingle();
  if (!s) {
    // Fresh database: create the settings row with its defaults, then show it.
    await db.from("store_settings").insert({ id: 1 });
    ({ data: s } = await db.from("store_settings").select("*").eq("id", 1).maybeSingle());
  }
  if (!s) return <p className="rounded-xl bg-red-50 p-4 text-red-800">Could not load settings. Check that supabase/schema.sql has been run in Supabase.</p>;
  const rs = (p: number) => String(p / 100);
  return (
    <>
      <PageHead title="Store settings" />
      <Flash ok={sp.ok} error={sp.error} />
      {/* key: after saving, the form reloads with what is really stored */}
      <form key={String(s.updated_at ?? "")} action={saveSettings} className="space-y-6">
        <Panel title="How customers order">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer gap-3 rounded-xl border-2 border-line p-4 has-[:checked]:border-forest has-[:checked]:bg-forest-soft">
              <input type="radio" name="order_mode" value="whatsapp" defaultChecked={s.order_mode === "whatsapp"} className="mt-1 accent-[#173A26]" />
              <span><b className="text-forest">WhatsApp ordering</b><span className="block text-[13px] text-muted">Order is saved here, customer sends it on WhatsApp, you confirm and collect payment. Mark the order Confirmed to deduct stock.</span></span>
            </label>
            <label className={`flex gap-3 rounded-xl border-2 border-line p-4 has-[:checked]:border-forest has-[:checked]:bg-forest-soft ${razorpayConfigured ? "cursor-pointer" : "opacity-60"}`}>
              <input type="radio" name="order_mode" value="razorpay" defaultChecked={s.order_mode === "razorpay"} disabled={!razorpayConfigured} className="mt-1 accent-[#173A26]" />
              <span><b className="text-forest">Online payment (Razorpay)</b><span className="block text-[13px] text-muted">{razorpayConfigured ? "Customers pay by UPI, card or netbanking at checkout. Stock is deducted automatically after payment." : "Add the Razorpay keys on the server first (README → Razorpay). Then this option unlocks."}</span></span>
            </label>
          </div>
          <p className="mt-3 text-[12px] text-muted">Cash on delivery is not offered.</p>
        </Panel>
        <Panel title="Contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="WhatsApp number (with 91)" name="whatsapp" defaultValue={s.whatsapp} required maxLength={15} hint="Orders are sent to this number" />
            <Field label="Phone shown on site" name="phone" defaultValue={s.phone} required maxLength={20} />
            <Field label="Email" name="email" type="email" defaultValue={s.email} required maxLength={120} />
            <Field label="Instagram handle" name="instagram" defaultValue={s.instagram} required maxLength={31} />
          </div>
        </Panel>
        <Panel title="Delivery charges">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Delivery fee ₹" name="shipping_fee" defaultValue={rs(s.shipping_fee_paise)} inputMode="decimal" required />
            <Field label="Free delivery on orders from ₹ (0 = never free)" name="free_above" defaultValue={rs(s.free_shipping_above_paise)} inputMode="decimal" required />
          </div>
        </Panel>
        <Panel title="Business & legal details (shown in footer and policies)">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Legal business name" name="legal_name" defaultValue={s.legal_name} maxLength={120} />
            <Field label="FSSAI licence no. (14 digits)" name="fssai" defaultValue={s.fssai} maxLength={14} inputMode="numeric" />
            <Field label="GSTIN" name="gstin" defaultValue={s.gstin} maxLength={15} />
            <TextArea label="Business address" name="address" defaultValue={s.address} maxLength={300} rows={2} />
          </div>
          <p className="mt-3 text-[12px] text-muted">Only enter real, verified details. Empty fields are hidden on the site.</p>
        </Panel>
        <Panel title="Gift bag at checkout">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3"><Check label="Offer a gift bag at checkout (also shows the tota gift banner on the homepage)" name="gift_bag_enabled" defaultChecked={s.gift_bag_enabled ?? false} /></div>
            <Field label="Name shown to customers" name="gift_bag_label" defaultValue={s.gift_bag_label ?? "Keshilo gift bag"} maxLength={60} />
            <Field label="Price ₹ (0 = free)" name="gift_bag_price" defaultValue={String((s.gift_bag_paise ?? 0) / 100)} inputMode="decimal" />
          </div>
        </Panel>
        <Panel title="Homepage">
          <div className="grid gap-4">
            <Field label="Announcement bar (empty = off)" name="announcement" defaultValue={s.announcement} maxLength={140} placeholder="Free delivery on orders above ₹599" />
            <Check label="Show newsletter sign-up" name="newsletter_enabled" defaultChecked={s.newsletter_enabled} />
          </div>
        </Panel>
        <div className="sticky bottom-0 -mx-4 border-t border-line bg-[#F4F1E8]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl"><Submit>Save settings</Submit></div>
      </form>
      <ServerSetup />
    </>
  );
}

/**
 * Shows which keys this deployment can see — yes/no only, never a value — so a key added in
 * Vercel but not live yet (wrong name, wrong environment, no redeploy) is obvious.
 */
function ServerSetup() {
  const has = (n: string) => Boolean((process.env[n] ?? "").trim());
  const rz = razorpayEnvStatus();
  const rows: Array<[string, boolean, string]> = [
    ["Supabase URL", has("NEXT_PUBLIC_SUPABASE_URL"), "NEXT_PUBLIC_SUPABASE_URL"],
    ["Supabase secret key", has("SUPABASE_SERVICE_ROLE_KEY"), "SUPABASE_SERVICE_ROLE_KEY"],
    [`Razorpay Key ID${rz.keyId ? ` (${rz.mode} mode)` : ""}`, rz.keyId, "NEXT_PUBLIC_RAZORPAY_KEY_ID"],
    ["Razorpay Key Secret", rz.keySecret, "RAZORPAY_KEY_SECRET"],
    ["Razorpay webhook secret", rz.webhookSecret, "RAZORPAY_WEBHOOK_SECRET"],
    ["Order emails (Resend)", has("RESEND_API_KEY"), "RESEND_API_KEY"],
    ["Instagram import", has("INSTAGRAM_ACCESS_TOKEN"), "INSTAGRAM_ACCESS_TOKEN"],
  ];
  const sha = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 7);
  return (
    <Panel title="Server setup (keys this deployment can see)" className="mt-6">
      <ul className="divide-y divide-line text-[14px]">
        {rows.map(([label, ok, name]) => (
          <li key={name} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span><b className="text-forest">{label}</b> <code className="ml-1 text-[12px] text-muted">{name}</code></span>
            <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{ok ? "✓ Found" : "✗ Missing"}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
        Values are never shown. “Missing” means this live deployment does not have it: check the exact name in Vercel → Settings → Environment Variables, tick <b>Production</b>, then Redeploy.
        {sha && <> Live build: <code>{sha}</code>{process.env.VERCEL_ENV ? ` (${process.env.VERCEL_ENV})` : ""}.</>}
      </p>
    </Panel>
  );
}
