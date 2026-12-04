import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { Badge, Check, Empty, Field, Flash, LinkBtn, PageHead, Panel, TextArea } from "@/components/admin/ui";
import { Submit } from "@/components/admin/Submit";
import { deletePost, savePost } from "./actions";
import { assertAdminPage } from "@/lib/admin";

type Post = { id: string; slug: string; title: string; excerpt: string; cover_url: string; body: string; published: boolean; published_at: string | null; updated_at: string };

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string; edit?: string; new?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const db = adminClient()!;
  const { data, error } = await db.from("blog_posts").select("*").order("updated_at", { ascending: false }).limit(200);
  const posts = (data ?? []) as Post[];
  const editing = sp.edit ? posts.find((p) => p.id === sp.edit) : undefined;
  const showForm = Boolean(editing || sp.new);
  return (
    <>
      <PageHead title="Blog" sub="Gift guides, recipes and updates. Drafts are only visible here." action={!showForm && <LinkBtn href="/admin/blog?new=1">+ New post</LinkBtn>} />
      <Flash ok={sp.ok} error={sp.error || (error ? "Blog is not set up yet — run supabase/migrations/002_store_upgrade.sql in Supabase." : undefined)} />
      {showForm ? (
        <Panel title={editing ? "Edit post" : "New post"} action={<Link href="/admin/blog" className="text-[13px] font-semibold text-forest">Cancel</Link>}>
          <form action={savePost} className="grid gap-4 sm:grid-cols-2">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Field label="Title" name="title" defaultValue={editing?.title} required maxLength={160} className="sm:col-span-2" />
            <Field label="URL slug" name="slug" defaultValue={editing?.slug} required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" hint="e.g. diwali-gift-ideas → /blog/diwali-gift-ideas" />
            <Field label="Short summary" name="excerpt" defaultValue={editing?.excerpt} maxLength={300} />
            <div><label className="label" htmlFor="bp-cover">Cover image (upload)</label><input id="bp-cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-[14px]" /></div>
            <Field label="…or cover image link" name="cover_url" defaultValue={editing?.cover_url} maxLength={400} />
            <TextArea label="Post text" name="body" defaultValue={editing?.body} rows={16} maxLength={30000} className="sm:col-span-2" />
            <p className="-mt-2 text-[12px] text-muted sm:col-span-2">Leave an empty line between paragraphs. Start a line with “## ” for a heading and “- ” for a bullet point.</p>
            <Check label="Published (visible on the website)" name="published" defaultChecked={editing?.published} />
            <div className="sm:col-span-2"><Submit>Save post</Submit></div>
          </form>
        </Panel>
      ) : (
        <Panel>
          {posts.length ? (
            <ul className="divide-y divide-line">
              {posts.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/blog?edit=${p.id}`} className="font-semibold text-forest hover:underline">{p.title}</Link> {p.published ? <Badge tone="bg-emerald-100 text-emerald-900">Published</Badge> : <Badge>Draft</Badge>}
                    <p className="text-[12px] text-muted">/blog/{p.slug} · updated {new Date(p.updated_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
                  </div>
                  <div className="flex gap-2">
                    {p.published && <Link href={`/blog/${p.slug}`} target="_blank" className="btn-outline min-h-[34px] px-3 text-[12px]">View ↗</Link>}
                    <Link href={`/admin/blog?edit=${p.id}`} className="btn-outline min-h-[34px] px-3 text-[12px]">Edit</Link>
                    <form action={deletePost}><input type="hidden" name="id" value={p.id} /><Submit variant="danger" className="!min-h-[34px] !px-3 !text-[12px]" confirm={`Delete “${p.title}”?`}>Delete</Submit></form>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty>No posts yet.</Empty>}
        </Panel>
      )}
    </>
  );
}
