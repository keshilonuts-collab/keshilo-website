import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser, serverClient } from "@/lib/supabase/server";
import { rupees } from "@/lib/format";
import type { OrderStatus } from "@/lib/order-status";
import { OrderTimeline } from "@/components/OrderTimeline";
import { RepeatOrder } from "./RepeatOrder";

export const metadata: Metadata = { title: "Order details", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderDetail({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const user = await currentUser();
  if (!user) redirect("/account");
  // RLS: a customer can only read their own orders.
  const sb = (await serverClient())!;
  const { data: o } = await sb
    .from("orders")
    .select("order_number,status,created_at,customer_name,phone,address,subtotal_paise,discount_paise,coupon_code,shipping_paise,total_paise,courier,tracking_number,tracking_url,order_items(sku,name,label,price_paise,qty)")
    .eq("order_number", no.toUpperCase().slice(0, 20))
    .maybeSingle();
  if (!o) notFound();
  const a = o.address as { line1: string; line2?: string; city: string; state: string; pincode: string };
  const items = o.order_items as Array<{ sku: string; name: string; label: string; price_paise: number; qty: number }>;
  return (
    <section className="wrap max-w-3xl py-12">
      <Link href="/account" className="text-[14px] text-muted hover:text-forest">← My orders</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="h-display text-3xl">Order #{o.order_number}</h1>
        <p className="text-[14px] text-muted">{new Date(o.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
      </div>
      <div className="card mt-6 p-5"><OrderTimeline status={o.status as OrderStatus} />
        {(o.courier || o.tracking_number) && (
          <p className="mt-4 rounded-xl bg-forest-soft p-3 text-[14px] text-forest"><b>{o.courier || "Courier"}</b>{o.tracking_number && <> · <span className="font-mono">{o.tracking_number}</span></>}
            {/^https:\/\//.test(o.tracking_url) && <> · <a href={o.tracking_url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Track shipment</a></>}</p>
        )}
      </div>
      <div className="card mt-4 divide-y divide-line">
        {items.map((i) => (
          <div key={i.sku} className="flex justify-between gap-3 p-4 text-[14px]"><span>{i.name} <span className="text-muted">({i.label}) × {i.qty}</span></span><span className="font-semibold tabular-nums">{rupees(i.price_paise * i.qty)}</span></div>
        ))}
        <dl className="space-y-1 p-4 text-[14px] tabular-nums">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rupees(o.subtotal_paise)}</dd></div>
          {o.discount_paise > 0 && <div className="flex justify-between"><dt className="text-muted">Discount {o.coupon_code && `(${o.coupon_code})`}</dt><dd>−{rupees(o.discount_paise)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{o.shipping_paise ? rupees(o.shipping_paise) : "Free"}</dd></div>
          <div className="flex justify-between font-display text-lg font-bold text-forest"><dt>Total</dt><dd>{rupees(o.total_paise)}</dd></div>
        </dl>
      </div>
      <div className="card mt-4 p-5 text-[14px]"><p className="font-semibold text-forest">Delivery address</p><p className="mt-1 text-muted">{o.customer_name}, {o.phone}<br />{[a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(", ")}</p></div>
      <RepeatOrder items={items.map((i) => ({ sku: i.sku, qty: i.qty }))} />
    </section>
  );
}
