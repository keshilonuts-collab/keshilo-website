import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { rupees } from "@/lib/format";
import { whatsappUrl } from "@/lib/config";
import { Badge, Empty, PageHead, Panel, Table } from "@/components/admin/ui";
import { assertAdminPage } from "@/lib/admin";

const COUNTED = ["confirmed", "paid", "packed", "shipped", "delivered"];

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await assertAdminPage();
  const q = ((await searchParams).q ?? "").trim().toLowerCase().slice(0, 40);
  const db = adminClient()!;
  const [{ data: orders }, { data: profiles }, { count: subs }] = await Promise.all([
    db.from("orders").select("user_id,customer_name,phone,email,status,total_paise,created_at").order("created_at", { ascending: false }).limit(2000),
    db.from("profiles").select("id,full_name,phone,role,created_at").limit(2000),
    db.from("newsletter_subscribers").select("email", { count: "exact", head: true }),
  ]);
  // One row per customer: registered users by account, guests by phone number.
  type C = { key: string; name: string; phone: string; email: string; account: boolean; admin: boolean; orders: number; spent: number; last: string };
  const map = new Map<string, C>();
  for (const p of profiles ?? []) map.set(`u:${p.id}`, { key: `u:${p.id}`, name: p.full_name || "—", phone: p.phone || "", email: "", account: true, admin: p.role === "admin", orders: 0, spent: 0, last: p.created_at });
  for (const o of orders ?? []) {
    const key = o.user_id ? `u:${o.user_id}` : `p:${String(o.phone).replace(/\D/g, "").slice(-10)}`;
    const c = map.get(key) ?? { key, name: o.customer_name, phone: o.phone, email: o.email, account: Boolean(o.user_id), admin: false, orders: 0, spent: 0, last: o.created_at };
    c.orders += 1;
    if (COUNTED.includes(o.status)) c.spent += o.total_paise;
    if (!c.phone) c.phone = o.phone;
    if (!c.email) c.email = o.email;
    if (c.name === "—") c.name = o.customer_name;
    if (o.created_at > c.last) c.last = o.created_at;
    map.set(key, c);
  }
  let list = [...map.values()].sort((a, b) => b.spent - a.spent || b.last.localeCompare(a.last));
  if (q) list = list.filter((c) => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(q));

  return (
    <>
      <PageHead title="Customers" sub={`${list.length} customers · ${subs ?? 0} newsletter subscribers`} />
      <Panel>
        <form className="mb-4 flex gap-2" role="search"><input name="q" defaultValue={q} placeholder="Name, phone or email" className="field max-w-xs py-2.5" aria-label="Search customers" /><button className="btn-primary min-h-[44px] px-5 text-[14px]">Search</button></form>
        {list.length ? (
          <Table head={["Customer", "Contact", "Orders", "Spent", "Last activity", ""]}>
            {list.slice(0, 300).map((c) => {
              const digits = c.phone.replace(/\D/g, "").slice(-10);
              return (
                <tr key={c.key}>
                  <td className="px-3 py-2.5"><b className="text-forest">{c.name}</b> {c.account ? <Badge tone="bg-forest-soft text-forest">Account</Badge> : <Badge>Guest</Badge>} {c.admin && <Badge tone="bg-gold-light text-forest-ink">Admin</Badge>}</td>
                  <td className="px-3 py-2.5 text-[13px]">{c.phone}<br /><span className="text-muted">{c.email}</span></td>
                  <td className="px-3 py-2.5">{c.orders ? <Link href={`/admin/orders?q=${digits}`} className="font-semibold text-forest underline">{c.orders}</Link> : 0}</td>
                  <td className="px-3 py-2.5 font-semibold tabular-nums">{rupees(c.spent)}</td>
                  <td className="px-3 py-2.5 text-[13px] text-muted">{new Date(c.last).toLocaleDateString("en-IN", { dateStyle: "medium" })}</td>
                  <td className="px-3 py-2.5">{digits.length === 10 && <a href={whatsappUrl("91" + digits)} target="_blank" rel="noopener noreferrer" className="text-[13px] font-semibold text-[#128C4B]">WhatsApp</a>}</td>
                </tr>
              );
            })}
          </Table>
        ) : <Empty>No customers yet.</Empty>}
        <p className="mt-4 text-[12px] text-muted">Customer data is private. Don’t export or share it outside the business.</p>
      </Panel>
    </>
  );
}
