import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { Badge, Empty, Field, Flash, PageHead, Panel, Select, TextArea } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { Stars } from "@/components/home/Sections";
import { addReview, reviewAction } from "./actions";
import { assertAdminPage } from "@/lib/admin";

const TABS = ["pending", "approved", "hidden"] as const;

export default async function Reviews({ searchParams }: { searchParams: Promise<{ status?: string; ok?: string; error?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const tab = (TABS as readonly string[]).includes(sp.status ?? "") ? sp.status! : "pending";
  const db = adminClient()!;
  const [{ data }, { data: products }] = await Promise.all([
    db.from("reviews").select("id,name,rating,body,status,verified_purchase,source,created_at,products(name)").eq("status", tab).order("created_at", { ascending: false }).limit(100),
    db.from("products").select("id,name").order("sort"),
  ]);
  const small = "!min-h-[32px] !px-3 !text-[12px]";
  return (
    <>
      <PageHead title="Reviews" sub="Customer reviews appear on the website only after you approve them." />
      <Flash ok={sp.ok} error={sp.error} />
      <div className="mb-4 flex gap-2">
        {TABS.map((t) => <Link key={t} href={`/admin/reviews?status=${t}`} className={`rounded-full px-4 py-2 text-[13px] font-semibold capitalize ${t === tab ? "bg-forest text-cream" : "border border-line bg-white text-forest"}`}>{t}</Link>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel>
          {data?.length ? (
            <ul className="divide-y divide-line">
              {data.map((r) => (
                <li key={r.id} className="py-4">
                  <div className="flex flex-wrap items-center gap-2"><Stars n={r.rating} /><b className="text-forest">{r.name}</b><span className="text-[13px] text-muted">on {(r.products as unknown as { name: string } | null)?.name}</span>
                    {r.verified_purchase && <Badge tone="bg-emerald-100 text-emerald-900">Verified purchase</Badge>}{r.source === "admin" && <Badge>Added by admin</Badge>}</div>
                  <p className="mt-2 text-[14px]">{r.body}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tab !== "approved" && <form action={reviewAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="tab" value={tab} /><input type="hidden" name="op" value="approved" /><Submit className={small}>Approve</Submit></form>}
                    {tab !== "hidden" && <form action={reviewAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="tab" value={tab} /><input type="hidden" name="op" value="hidden" /><Submit variant="outline" className={small}>Hide</Submit></form>}
                    <form action={reviewAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="tab" value={tab} /><input type="hidden" name="op" value="delete" /><Submit variant="danger" className={small} confirm="Delete this review?">Delete</Submit></form>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty>No {tab} reviews.</Empty>}
        </Panel>
        <Panel title="Add a real customer review">
          <form action={addReview} className="grid gap-3">
            <Select label="Product" name="product_id" options={(products ?? []).map((p) => [p.id, p.name])} />
            <div className="grid grid-cols-[1fr_100px] gap-3"><Field label="Customer name" name="name" required maxLength={60} /><Select label="Stars" name="rating" options={[["5", "5"], ["4", "4"], ["3", "3"], ["2", "2"], ["1", "1"]]} /></div>
            <TextArea label="Review (their words)" name="body" required maxLength={1000} />
            <label className="flex items-start gap-2 text-[13px]"><input type="checkbox" name="genuine" className="mt-0.5 accent-[#173A26]" />I confirm a real customer wrote this. Never invent reviews.</label>
            <div><Submit>Add review</Submit></div>
          </form>
        </Panel>
      </div>
    </>
  );
}
