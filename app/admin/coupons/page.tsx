import { adminClient } from "@/lib/supabase/server";
import { rupees } from "@/lib/format";
import { Badge, Empty, Field, Flash, PageHead, Panel, Select, Table } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { createCoupon, deleteCoupon, toggleCoupon } from "./actions";
import { assertAdminPage } from "@/lib/admin";

export default async function Coupons({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const { data } = await adminClient()!.from("coupons").select("*").order("created_at", { ascending: false });
  return (
    <>
      <PageHead title="Coupons" sub="Discount codes customers can enter at checkout." />
      <Flash ok={sp.ok} error={sp.error} />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="All coupons">
          {data?.length ? (
            <Table head={["Code", "Discount", "Rules", "Used", "Status", ""]}>
              {data.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2.5 font-mono font-bold text-forest">{c.code}</td>
                  <td className="px-3 py-2.5">{c.kind === "percent" ? `${c.value}%` : rupees(c.value)}{c.max_discount_paise ? <span className="text-[12px] text-muted"> (max {rupees(c.max_discount_paise)})</span> : null}</td>
                  <td className="px-3 py-2.5 text-[12px] text-muted">{c.min_subtotal_paise ? `Min ${rupees(c.min_subtotal_paise)}` : "No minimum"}{c.ends_at ? <><br />Ends {new Date(c.ends_at).toLocaleDateString("en-IN")}</> : null}</td>
                  <td className="px-3 py-2.5">{c.used_count}{c.usage_limit ? ` / ${c.usage_limit}` : ""}</td>
                  <td className="px-3 py-2.5">{c.active ? <Badge tone="bg-emerald-100 text-emerald-900">Active</Badge> : <Badge>Off</Badge>}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-2">
                      <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="active" value={c.active ? "0" : "1"} /><Submit variant="outline" className="!min-h-[34px] !px-3 !text-[12px]">{c.active ? "Turn off" : "Turn on"}</Submit></form>
                      <form action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><Submit variant="danger" className="!min-h-[34px] !px-3 !text-[12px]" confirm={`Delete coupon ${c.code}?`}>Delete</Submit></form>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          ) : <Empty>No coupons yet.</Empty>}
        </Panel>
        <Panel title="New coupon">
          <form action={createCoupon} className="grid gap-3 sm:grid-cols-2">
            <Field label="Code" name="code" required maxLength={24} placeholder="WELCOME10" className="sm:col-span-2" pattern="[A-Za-z0-9_\-]{3,24}" />
            <Select label="Type" name="kind" options={[["percent", "Percent off"], ["flat", "Flat ₹ off"]]} />
            <Field label="Value (% or ₹)" name="value" required inputMode="decimal" />
            <Field label="Minimum order ₹" name="min" inputMode="decimal" placeholder="0" />
            <Field label="Max discount ₹ (for %)" name="max" inputMode="decimal" />
            <Field label="Usage limit (total)" name="limit" type="number" min={1} />
            <Field label="Ends on" name="ends" type="date" />
            <div className="sm:col-span-2"><Submit>Create coupon</Submit></div>
          </form>
        </Panel>
      </div>
    </>
  );
}
