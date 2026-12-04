import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { rupees } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL, STATUS_TONE, type OrderStatus } from "@/lib/order-status";
import { Badge, Empty, PageHead, Panel, Table } from "@/components/admin/ui";
import { assertAdminPage } from "@/lib/admin";

const PER = 30;

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const status = (ORDER_STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status! : "";
  const q = (sp.q ?? "").trim().slice(0, 40);
  const page = Math.max(1, Number(sp.page) || 1);
  const db = adminClient()!;
  let query = db.from("orders").select("id,order_number,status,payment_method,customer_name,phone,total_paise,created_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PER, page * PER - 1);
  if (status) query = query.eq("status", status);
  if (q) {
    const safe = q.replace(/[^\w\s+@.-]/g, "");
    query = query.or(`order_number.ilike.%${safe}%,phone.ilike.%${safe}%,customer_name.ilike.%${safe}%`);
  }
  const { data, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER));
  const link = (p: Record<string, string | number>) => `/admin/orders?${new URLSearchParams({ ...(status && { status }), ...(q && { q }), ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) })}`;

  return (
    <>
      <PageHead title="Orders" sub={`${count ?? 0} order${count === 1 ? "" : "s"}`} />
      <Panel>
        <form className="mb-4 flex flex-wrap gap-2" role="search">
          <input name="q" defaultValue={q} placeholder="Order no., phone or name" className="field max-w-xs py-2.5" aria-label="Search orders" />
          <select name="status" defaultValue={status} className="field w-auto py-2.5" aria-label="Status">
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
          <button className="btn-primary min-h-[44px] px-5 text-[14px]">Filter</button>
        </form>
        {data?.length ? (
          <Table head={["Order", "Customer", "Via", "Status", "Total", "Date"]}>
            {data.map((o) => (
              <tr key={o.id} className="hover:bg-cream/40">
                <td className="px-3 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-forest underline-offset-2 hover:underline">{o.order_number}</Link></td>
                <td className="px-3 py-3">{o.customer_name}<br /><span className="text-[12px] text-muted">{o.phone}</span></td>
                <td className="px-3 py-3 capitalize">{o.payment_method}</td>
                <td className="px-3 py-3"><Badge tone={STATUS_TONE[o.status as OrderStatus]}>{STATUS_LABEL[o.status as OrderStatus]}</Badge></td>
                <td className="px-3 py-3 font-semibold tabular-nums">{rupees(o.total_paise)}</td>
                <td className="px-3 py-3 text-[13px] text-muted">{new Date(o.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
              </tr>
            ))}
          </Table>
        ) : <Empty>No orders found.</Empty>}
        {pages > 1 && (
          <div className="mt-4 flex items-center justify-between text-[14px]">
            {page > 1 ? <Link href={link({ page: page - 1 })} className="font-semibold text-forest">← Newer</Link> : <span />}
            <span className="text-muted">Page {page} of {pages}</span>
            {page < pages ? <Link href={link({ page: page + 1 })} className="font-semibold text-forest">Older →</Link> : <span />}
          </div>
        )}
      </Panel>
    </>
  );
}
