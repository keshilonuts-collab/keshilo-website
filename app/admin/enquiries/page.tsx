import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { whatsappUrl } from "@/lib/config";
import { Badge, Empty, Flash, PageHead, Panel } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { WhatsAppIcon } from "@/components/Icons";
import { updateEnquiry } from "./actions";
import { assertAdminPage } from "@/lib/admin";

const STATUSES = ["new", "contacted", "quoted", "won", "closed"] as const;
const TONE: Record<string, string> = { new: "bg-amber-100 text-amber-900", contacted: "bg-sky-100 text-sky-900", quoted: "bg-indigo-100 text-indigo-900", won: "bg-emerald-100 text-emerald-900", closed: "bg-gray-200 text-gray-700" };

type E = { id: string; name: string; company: string; phone: string; email: string; city: string; occasion: string; quantity: string; message: string; status: string; admin_note: string; created_at: string };

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string; status?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const status = (STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status! : "";
  let q = adminClient()!.from("bulk_enquiries").select("*").order("created_at", { ascending: false }).limit(200);
  if (status) q = q.eq("status", status);
  const { data, error } = await q;
  const list = (data ?? []) as E[];
  return (
    <>
      <PageHead title="Bulk & corporate enquiries" sub="From the Bulk Order page. Reply on WhatsApp, then update the status." />
      <Flash ok={sp.ok} error={sp.error || (error ? "Not set up yet — run supabase/migrations/002_store_upgrade.sql in Supabase." : undefined)} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/enquiries" className={`rounded-full px-4 py-2 text-[13px] font-semibold ${!status ? "bg-forest text-cream" : "border border-line bg-white text-forest"}`}>All</Link>
        {STATUSES.map((s) => <Link key={s} href={`/admin/enquiries?status=${s}`} className={`rounded-full px-4 py-2 text-[13px] font-semibold capitalize ${status === s ? "bg-forest text-cream" : "border border-line bg-white text-forest"}`}>{s}</Link>)}
      </div>
      {list.length ? (
        <ul className="grid gap-4 xl:grid-cols-2">
          {list.map((e) => {
            const digits = e.phone.replace(/\D/g, "").slice(-10);
            return (
              <li key={e.id}>
                <Panel>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><b className="text-forest">{e.name}</b>{e.company && <span className="text-muted"> · {e.company}</span>}<p className="text-[12px] text-muted">{new Date(e.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}{e.city && ` · ${e.city}`}</p></div>
                    <Badge tone={TONE[e.status]}>{e.status}</Badge>
                  </div>
                  <dl className="mt-3 grid gap-1 text-[14px]">
                    {e.occasion && <div><dt className="inline font-semibold">Occasion: </dt><dd className="inline">{e.occasion}</dd></div>}
                    {e.quantity && <div><dt className="inline font-semibold">Quantity / budget: </dt><dd className="inline">{e.quantity}</dd></div>}
                    {e.message && <div><dt className="inline font-semibold">Message: </dt><dd className="inline whitespace-pre-line">{e.message}</dd></div>}
                    <div className="text-muted">{e.phone}{e.email && ` · ${e.email}`}</div>
                  </dl>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {digits.length === 10 && <a href={whatsappUrl("91" + digits, `Hello ${e.name}, this is Keshilo Nuts about your bulk enquiry${e.occasion ? ` (${e.occasion})` : ""}.`)} target="_blank" rel="noopener noreferrer" className="btn min-h-[36px] bg-[#25D366] px-3 text-[13px] text-white"><WhatsAppIcon className="h-4 w-4" />WhatsApp</a>}
                    <a href={`tel:${e.phone.replace(/\s/g, "")}`} className="btn-outline min-h-[36px] px-3 text-[13px]">Call</a>
                    {e.email && <a href={`mailto:${e.email}?subject=${encodeURIComponent("Keshilo Nuts — your bulk enquiry")}`} className="btn-outline min-h-[36px] px-3 text-[13px]">Email</a>}
                  </div>
                  <form action={updateEnquiry} className="mt-4 grid gap-2 border-t border-line pt-3 sm:grid-cols-[150px_1fr_auto] sm:items-end">
                    <input type="hidden" name="id" value={e.id} />
                    <select name="status" defaultValue={e.status} className="field py-2 capitalize" aria-label="Status">{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                    <input name="admin_note" defaultValue={e.admin_note} maxLength={1000} placeholder="Internal note (quote sent, follow up on…)" className="field py-2" aria-label="Internal note" />
                    <Submit variant="outline" className="!min-h-[40px]">Save</Submit>
                  </form>
                </Panel>
              </li>
            );
          })}
        </ul>
      ) : <Panel><Empty>No enquiries{status ? ` with status “${status}”` : ""} yet.</Empty></Panel>}
    </>
  );
}
