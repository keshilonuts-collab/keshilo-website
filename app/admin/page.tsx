import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { getSettings, onlinePaymentsLive } from "@/lib/settings";
import { rupees } from "@/lib/format";
import { STATUS_LABEL, STATUS_TONE, type OrderStatus } from "@/lib/order-status";
import { Badge, Empty, PageHead, Panel } from "@/components/admin/ui";
import { assertAdminPage } from "@/lib/admin";

const COUNTED = ["confirmed", "paid", "packed", "shipped", "delivered"];

export default async function Overview() {
  await assertAdminPage();
  const db = adminClient()!;
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [{ data: orders }, { data: variants }, { count: pendingReviews }, settings, online, { count: newEnquiries, error: enqErr }] = await Promise.all([
    db.from("orders").select("id,order_number,status,total_paise,customer_name,created_at,payment_method").gte("created_at", since).order("created_at", { ascending: false }).limit(500),
    db.from("product_variants").select("sku,label,price_paise,stock,active,products(name)").eq("active", true),
    db.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    getSettings(), onlinePaymentsLive(),
    db.from("bulk_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  const list = orders ?? [];
  const sales = list.filter((o) => COUNTED.includes(o.status));
  const revenue = sales.reduce((a, o) => a + o.total_paise, 0);
  const todayCount = list.filter((o) => new Date(o.created_at) >= today).length;
  const toAction = list.filter((o) => o.status === "placed" || o.status === "confirmed" || o.status === "paid");
  const v = (variants ?? []) as unknown as Array<{ sku: string; label: string; price_paise: number | null; stock: number; products: { name: string } | null }>;
  const unpriced = v.filter((x) => x.price_paise === null);
  const low = v.filter((x) => x.price_paise !== null && x.stock <= 5).sort((a, b) => a.stock - b.stock);

  const kpis = [
    ["Orders today", String(todayCount)],
    ["Sales (30 days)", rupees(revenue)],
    ["Orders to handle", String(toAction.length)],
    ["Reviews waiting", String(pendingReviews ?? 0)],
  ];

  return (
    <>
      <PageHead title="Overview" sub={`Ordering mode: ${online ? "Razorpay (online payment)" : "WhatsApp"} · change it in Settings`} />
      {(unpriced.length > 0 || !settings.fssai || enqErr || (newEnquiries ?? 0) > 0) && (
        <div className="mb-6 space-y-2">
          {enqErr && <p className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-800"><b>Database update needed:</b> run <code>supabase/migrations/002_store_upgrade.sql</code> in Supabase → SQL Editor to switch on combos, gift bag, blog and bulk enquiries.</p>}
          {(newEnquiries ?? 0) > 0 && <p className="rounded-xl bg-sky-50 px-4 py-3 text-[14px] text-sky-900"><b>{newEnquiries} new bulk enquir{newEnquiries === 1 ? "y" : "ies"}</b> waiting. <Link href="/admin/enquiries?status=new" className="font-semibold underline">Open</Link></p>}
          {unpriced.length > 0 && <p className="rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-900"><b>{unpriced.length} pack size{unpriced.length > 1 ? "s" : ""} have no price yet</b> and show “Price coming soon”. <Link href="/admin/inventory" className="font-semibold underline">Add prices &amp; stock</Link></p>}
          {!settings.fssai && <p className="rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-900">FSSAI number, legal name and address are missing. <Link href="/admin/settings" className="font-semibold underline">Add them in Settings</Link> before launch.</p>}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(([k, val]) => (
          <div key={k} className="rounded-2xl border border-line bg-white p-4"><p className="text-[12px] font-semibold uppercase tracking-wide text-muted">{k}</p><p className="mt-1 font-display text-2xl font-bold text-forest">{val}</p></div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Orders to handle" action={<Link href="/admin/orders" className="text-[13px] font-semibold text-forest">All orders →</Link>}>
          {toAction.length ? (
            <ul className="divide-y divide-line">
              {toAction.slice(0, 10).map((o) => (
                <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-cream/40">
                  <span><b className="text-forest">{o.order_number}</b> <span className="text-muted">· {o.customer_name}</span><br /><span className="text-[12px] text-muted">{new Date(o.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span></span>
                  <span className="text-right"><Badge tone={STATUS_TONE[o.status as OrderStatus]}>{STATUS_LABEL[o.status as OrderStatus]}</Badge><br /><span className="text-[13px] font-semibold tabular-nums">{rupees(o.total_paise)}</span></span>
                </Link></li>
              ))}
            </ul>
          ) : <Empty>Nothing waiting. New WhatsApp orders will appear here.</Empty>}
        </Panel>
        <Panel title="Low stock (5 or less)" action={<Link href="/admin/inventory" className="text-[13px] font-semibold text-forest">Inventory →</Link>}>
          {low.length ? (
            <ul className="divide-y divide-line text-[14px]">
              {low.slice(0, 12).map((x) => <li key={x.sku} className="flex justify-between py-2"><span>{x.products?.name} <span className="text-muted">{x.label}</span></span><b className={x.stock === 0 ? "text-red-700" : "text-amber-700"}>{x.stock}</b></li>)}
            </ul>
          ) : <Empty>All priced packs have more than 5 in stock.</Empty>}
        </Panel>
      </div>
    </>
  );
}
