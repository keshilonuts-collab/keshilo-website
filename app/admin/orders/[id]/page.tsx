import Link from "next/link";
import { notFound } from "next/navigation";
import { adminClient } from "@/lib/supabase/server";
import { rupees } from "@/lib/format";
import { whatsappUrl } from "@/lib/config";
import { ORDER_STATUSES, STATUS_LABEL, STATUS_TONE, type OrderStatus } from "@/lib/order-status";
import { Badge, Field, Flash, PageHead, Panel, TextArea } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { WhatsAppIcon } from "@/components/Icons";
import { saveShipping, setStatus } from "../actions";
import { assertAdminPage } from "@/lib/admin";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  await assertAdminPage();
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = adminClient()!;
  const { data: o } = await db.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (!o) notFound();
  const a = o.address as { line1: string; line2?: string; city: string; state: string; pincode: string };
  const items = o.order_items as Array<{ id: string; sku: string; name: string; label: string; price_paise: number; qty: number }>;
  const phone = String(o.phone).replace(/\D/g, "").slice(-10);
  const msg = `Hello ${o.customer_name}, this is Keshilo Nuts about your order ${o.order_number} (${rupees(o.total_paise)}).`;

  return (
    <>
      <Link href="/admin/orders" className="text-[14px] text-muted hover:text-forest">← Orders</Link>
      <PageHead title={`Order ${o.order_number}`} sub={`${new Date(o.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · via ${o.payment_method}`}
        action={<Badge tone={STATUS_TONE[o.status as OrderStatus]}>{STATUS_LABEL[o.status as OrderStatus]}</Badge>} />
      <Flash ok={sp.ok} error={sp.error} />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Items">
            <ul className="divide-y divide-line text-[14px]">
              {items.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2.5"><span>{i.name} <span className="text-muted">({i.label}) × {i.qty}</span><br /><span className="font-mono text-[12px] text-muted">{i.sku}</span></span><span className="font-semibold tabular-nums">{rupees(i.price_paise * i.qty)}</span></li>)}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-[14px] tabular-nums">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rupees(o.subtotal_paise)}</dd></div>
              {o.discount_paise > 0 && <div className="flex justify-between"><dt className="text-muted">Discount ({o.coupon_code})</dt><dd>−{rupees(o.discount_paise)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{o.shipping_paise ? rupees(o.shipping_paise) : "Free"}</dd></div>
              {o.gift_bag && <div className="flex justify-between"><dt className="text-muted">Gift bag</dt><dd>{o.gift_bag_paise ? rupees(o.gift_bag_paise) : "Free"}</dd></div>}
              <div className="flex justify-between font-display text-lg font-bold text-forest"><dt>Total</dt><dd>{rupees(o.total_paise)}</dd></div>
            </dl>
            {o.razorpay_payment_id && <p className="mt-3 text-[12px] text-muted">Razorpay payment: <span className="font-mono">{o.razorpay_payment_id}</span></p>}
            <p className="mt-2 text-[12px] text-muted">Stock deducted: {o.stock_deducted ? "yes" : "no (happens when you mark Confirmed/Paid)"}</p>
          </Panel>
          <Panel title="Shipping & notes">
            <form action={saveShipping} className="grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="id" value={o.id} />
              <Field label="Courier" name="courier" defaultValue={o.courier} maxLength={60} placeholder="Delhivery, DTDC…" />
              <Field label="Tracking number" name="tracking_number" defaultValue={o.tracking_number} maxLength={60} />
              <Field label="Tracking link (https://…)" name="tracking_url" defaultValue={o.tracking_url} className="sm:col-span-2" maxLength={300} />
              <TextArea label="Internal note (customer can't see)" name="admin_note" defaultValue={o.admin_note} className="sm:col-span-2" maxLength={1000} />
              <div><Submit>Save</Submit></div>
            </form>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Status">
            <form action={setStatus} className="flex gap-2">
              <input type="hidden" name="id" value={o.id} />
              <select name="status" defaultValue={o.status} className="field py-2.5" aria-label="Order status">
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
              <Submit>Update</Submit>
            </form>
            <p className="mt-3 text-[12px] leading-relaxed text-muted">Confirmed / Paid / Packed / Shipped / Delivered deduct stock once. Cancelled / Refunded / Failed put it back.</p>
          </Panel>
          <Panel title="Customer">
            <p className="text-[14px]"><b>{o.customer_name}</b><br />{o.phone}{o.email && <><br />{o.email}</>}</p>
            <p className="mt-3 text-[14px] text-muted">{[a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(", ")}</p>
            {o.customer_note && <p className="mt-3 rounded-xl bg-cream p-3 text-[14px]"><b>Customer note:</b> {o.customer_note}</p>}
            {o.gift_bag && <p className="mt-3 rounded-xl bg-gold/15 p-3 text-[14px]"><b>🎁 Gift bag</b> ({o.gift_bag_paise ? rupees(o.gift_bag_paise) : "free"}){o.gift_message && <><br /><b>Message:</b> {o.gift_message}</>}</p>}
            <a href={whatsappUrl("91" + phone, msg)} target="_blank" rel="noopener noreferrer" className="btn mt-4 min-h-[42px] w-full bg-[#25D366] px-4 text-[14px] text-white"><WhatsAppIcon /> Message customer</a>
          </Panel>
        </div>
      </div>
    </>
  );
}
