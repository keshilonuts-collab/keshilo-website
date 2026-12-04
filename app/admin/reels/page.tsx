import { adminClient } from "@/lib/supabase/server";
import { Badge, Empty, Field, Flash, PageHead, Panel, Select, Check } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { addPost, linkProducts, postAction, refreshInstagram } from "./actions";
import { assertAdminPage } from "@/lib/admin";

export default async function Reels({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const db = adminClient()!;
  const [{ data: posts }, { data: products }] = await Promise.all([
    db.from("instagram_posts").select("*, product_social_links(product_id)").order("featured", { ascending: false }).order("sort").order("posted_at", { ascending: false, nullsFirst: false }).limit(60),
    db.from("products").select("id,name").order("sort"),
  ]);
  const connected = Boolean(process.env.INSTAGRAM_ACCESS_TOKEN);
  const small = "!min-h-[32px] !px-2.5 !text-[12px]";
  return (
    <>
      <PageHead title="Instagram reels & posts" sub="Shown in “Our Reels” on the homepage. Featured first; hidden ones never show."
        action={<form action={refreshInstagram}><Submit variant={connected ? "gold" : "outline"}>{connected ? "Refresh from Instagram" : "Instagram not connected"}</Submit></form>} />
      <Flash ok={sp.ok} error={sp.error} />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title={`Posts (${posts?.length ?? 0})`}>
          {posts?.length ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {posts.map((p) => {
                const linked = new Set((p.product_social_links as Array<{ product_id: string }>).map((l) => l.product_id));
                return (
                  <li key={p.id} className={`overflow-hidden rounded-xl border border-line ${p.hidden ? "opacity-60" : ""}`}>
                    <div className="flex gap-3 p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.cover_url || p.media_url} alt="" className="h-28 w-20 shrink-0 rounded-lg object-cover" loading="lazy" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-1"><Badge>{p.kind}</Badge>{p.featured && <Badge tone="bg-gold-light text-forest-ink">Featured</Badge>}{p.hidden && <Badge tone="bg-red-100 text-red-800">Hidden</Badge>}{p.ig_id && <Badge tone="bg-sky-100 text-sky-900">From Instagram</Badge>}</div>
                        <p className="mt-1 line-clamp-3 text-[12px] text-muted">{p.caption || "No caption"}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {[[p.featured ? "unfeature" : "feature", p.featured ? "Unfeature" : "Feature"], [p.hidden ? "show" : "hide", p.hidden ? "Show" : "Hide"]].map(([op, label]) => (
                            <form key={op} action={postAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="op" value={op} /><Submit variant="outline" className={small}>{label}</Submit></form>
                          ))}
                          <form action={postAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="op" value="delete" /><Submit variant="danger" className={small} confirm="Delete this post from the website?">Delete</Submit></form>
                        </div>
                      </div>
                    </div>
                    <details className="border-t border-line px-3 py-2">
                      <summary className="cursor-pointer text-[12px] font-semibold text-forest">Shop the Look: {linked.size} product(s)</summary>
                      <form action={linkProducts} className="mt-2">
                        <input type="hidden" name="id" value={p.id} />
                        <div className="grid grid-cols-2 gap-1 text-[13px]">
                          {(products ?? []).map((pr) => <label key={pr.id} className="flex items-center gap-1.5"><input type="checkbox" name="product" value={pr.id} defaultChecked={linked.has(pr.id)} className="accent-[#173A26]" />{pr.name}</label>)}
                        </div>
                        <Submit variant="outline" className={`mt-2 ${small}`}>Save links</Submit>
                      </form>
                    </details>
                  </li>
                );
              })}
            </ul>
          ) : <Empty>No posts yet. Add one by hand, or connect Instagram.</Empty>}
        </Panel>
        <Panel title="Add a post by hand">
          <form action={addPost} className="grid gap-3">
            <div><label className="label" htmlFor="r-c">Cover image (vertical 9:16 works best)</label><input id="r-c" name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-[14px]" /></div>
            <Field label="…or cover image link" name="cover_url" maxLength={400} />
            <Field label="Instagram post link" name="permalink" maxLength={300} placeholder="https://www.instagram.com/reel/…" />
            <Field label="Caption" name="caption" maxLength={500} />
            <div className="grid grid-cols-2 gap-3"><Select label="Type" name="kind" options={[["reel", "Reel"], ["post", "Post"], ["promo", "Promo"]]} /><Field label="Order" name="sort" type="number" min={0} max={99} defaultValue={0} /></div>
            <Check label="Feature it (shows first)" name="featured" />
            <div><Submit>Add post</Submit></div>
          </form>
          <p className="mt-4 text-[12px] text-muted">We never show likes or view counts. Only post content you own.</p>
        </Panel>
      </div>
    </>
  );
}
