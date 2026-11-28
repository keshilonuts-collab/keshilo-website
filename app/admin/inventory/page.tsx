import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { Empty, Flash, PageHead, Panel, Table } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { adjustStock, saveVariant } from "../products/actions";

type V = { id: string; sku: string; label: string; price_paise: number | null; mrp_paise: number | null; stock: number; active: boolean; sort: number; product_id: string; products: { name: string; sort: number } | null };
const r = (p: number | null) => (p === null ? "" : String(p / 100));

export default async function Inventory({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const db = adminClient()!;
  const [{ data: vs }, { data: tx }] = await Promise.all([
    db.from("product_variants").select("id,sku,label,price_paise,mrp_paise,stock,active,sort,product_id,products(name,sort)"),
    db.from("inventory_transactions").select("id,sku,delta,reason,note,created_at").order("created_at", { ascending: false }).limit(40),
  ]);
  const list = ((vs ?? []) as unknown as V[]).sort((a, b) => (a.products?.sort ?? 0) - (b.products?.sort ?? 0) || a.sort - b.sort);
  const inp = "field px-2 py-2 text-[14px]";
  return (
    <>
      <PageHead title="Inventory & prices" sub="Edit every pack size in one place. Prices in rupees; empty price = “Price coming soon”." />
      <Flash ok={sp.ok} error={sp.error} />
      <Panel className="mb-6">
        {list.length ? (
          <Table head={["Product", "SKU", "Price ₹", "MRP ₹", "Stock", "On", ""]}>
            {list.map((v) => (
              <tr key={v.id} className={v.price_paise === null ? "bg-amber-50/60" : v.stock === 0 ? "bg-red-50/50" : ""}>
                <td className="px-3 py-2"><Link href={`/admin/products/${v.product_id}`} className="font-semibold text-forest hover:underline">{v.products?.name}</Link><br /><span className="text-[12px] text-muted">{v.label}</span></td>
                <td className="px-3 py-2 font-mono text-[12px]">{v.sku}</td>
                <td className="px-3 py-2" colSpan={5}>
                  <form action={saveVariant} className="grid grid-cols-[90px_90px_80px_40px_auto] items-center gap-2">
                    <input type="hidden" name="product_id" value={v.product_id} /><input type="hidden" name="variant_id" value={v.id} />
                    <input type="hidden" name="label" value={v.label} /><input type="hidden" name="sku" value={v.sku} /><input type="hidden" name="sort" value={v.sort} />
                    <input type="hidden" name="return" value="/admin/inventory" />
                    <input name="price" defaultValue={r(v.price_paise)} inputMode="decimal" placeholder="—" className={inp} aria-label={`Price for ${v.sku}`} />
                    <input name="mrp" defaultValue={r(v.mrp_paise)} inputMode="decimal" placeholder="—" className={inp} aria-label={`MRP for ${v.sku}`} />
                    <input name="stock" type="number" min={0} defaultValue={v.stock} className={inp} aria-label={`Stock for ${v.sku}`} />
                    <input type="checkbox" name="active" defaultChecked={v.active} className="h-4 w-4 accent-[#173A26]" aria-label={`${v.sku} visible`} />
                    <Submit variant="outline" className="!min-h-[38px] !px-3">Save</Submit>
                  </form>
                </td>
              </tr>
            ))}
          </Table>
        ) : <Empty>No pack sizes yet.</Empty>}
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <Panel title="Add or remove stock">
          <form action={adjustStock} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="return" value="/admin/inventory" />
            <div className="sm:col-span-2"><label className="label" htmlFor="adj-v">Pack</label>
              <select id="adj-v" name="variant_id" className="field py-2.5" required>{list.map((v) => <option key={v.id} value={v.id}>{v.products?.name} — {v.label} (now {v.stock})</option>)}</select></div>
            <div><label className="label" htmlFor="adj-d">Change (+ or −)</label><input id="adj-d" name="delta" type="number" required className="field py-2.5" placeholder="+50 or -3" /></div>
            <div><label className="label" htmlFor="adj-r">Reason</label><select id="adj-r" name="reason" className="field py-2.5"><option value="restock">New stock arrived</option><option value="manual">Damaged / sample / other</option><option value="correction">Count correction</option></select></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="adj-n">Note</label><input id="adj-n" name="note" maxLength={200} className="field py-2.5" /></div>
            <div><Submit>Apply</Submit></div>
          </form>
        </Panel>
        <Panel title="Recent stock movements">
          {tx?.length ? (
            <ul className="divide-y divide-line text-[13px]">
              {tx.map((t) => (
                <li key={t.id} className="flex justify-between gap-3 py-2">
                  <span><span className="font-mono">{t.sku}</span> <span className="text-muted">· {t.reason}{t.note ? ` · ${t.note}` : ""}</span><br /><span className="text-muted">{new Date(t.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span></span>
                  <b className={t.delta < 0 ? "text-red-700" : "text-emerald-700"}>{t.delta > 0 ? "+" : ""}{t.delta}</b>
                </li>
              ))}
            </ul>
          ) : <Empty>No stock movements yet.</Empty>}
        </Panel>
      </div>
    </>
  );
}
