import { adminClient } from "@/lib/supabase/server";
import { Badge, Empty, Field, Flash, PageHead, Panel } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { bannerAction, createBanner } from "./actions";
import { assertAdminPage } from "@/lib/admin";

export default async function Banners({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const { data } = await adminClient()!.from("banners").select("*").order("sort").order("created_at");
  return (
    <>
      <PageHead title="Homepage banners" sub="With no active banner, the homepage shows the default Keshilo hero." />
      <Flash ok={sp.ok} error={sp.error} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Banners">
          {data?.length ? (
            <ul className="space-y-4">
              {data.map((b) => (
                <li key={b.id} className="overflow-hidden rounded-xl border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.image_desktop} alt="" className="aspect-[21/8] w-full object-cover" />
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <div><b className="text-forest">{b.title || "(no title)"}</b> {b.active ? <Badge tone="bg-emerald-100 text-emerald-900">Live</Badge> : <Badge>Off</Badge>}<p className="text-[12px] text-muted">{b.subtitle} · button → {b.cta_href} · order {b.sort}</p></div>
                    <div className="flex gap-2">
                      <form action={bannerAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="op" value={b.active ? "off" : "on"} /><Submit variant="outline" className="!min-h-[34px] !px-3 !text-[12px]">{b.active ? "Turn off" : "Turn on"}</Submit></form>
                      <form action={bannerAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="op" value="delete" /><Submit variant="danger" className="!min-h-[34px] !px-3 !text-[12px]" confirm="Delete this banner?">Delete</Submit></form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty>No banners. The default hero is showing.</Empty>}
        </Panel>
        <Panel title="Add banner">
          <form action={createBanner} className="grid gap-3">
            <div><label className="label" htmlFor="b-d">Desktop image (wide, ~2100×800) *</label><input id="b-d" name="desktop" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-[14px]" /></div>
            <Field label="…or desktop image link" name="desktop_url" maxLength={400} />
            <div><label className="label" htmlFor="b-m">Mobile image (tall, ~1080×1350)</label><input id="b-m" name="mobile" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-[14px]" /></div>
            <Field label="…or mobile image link" name="mobile_url" maxLength={400} />
            <Field label="Title" name="title" maxLength={80} />
            <Field label="Subtitle" name="subtitle" maxLength={120} />
            <div className="grid grid-cols-2 gap-3"><Field label="Button text" name="cta_label" defaultValue="Shop Now" maxLength={30} /><Field label="Button link" name="cta_href" defaultValue="/shop" maxLength={120} /></div>
            <Field label="Order" name="sort" type="number" min={0} max={99} defaultValue={0} />
            <div><Submit>Add banner</Submit></div>
          </form>
        </Panel>
      </div>
    </>
  );
}
