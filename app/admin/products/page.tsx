import Image from "next/image";
import Link from "next/link";
import { adminClient } from "@/lib/supabase/server";
import { PRODUCT_SELECT, mapProduct, type ProductRow } from "@/lib/catalog";
import { CATEGORY_LABEL } from "@/lib/categories";
import { rupees } from "@/lib/format";
import { Badge, Empty, Flash, LinkBtn, PageHead, Panel } from "@/components/admin/ui";
import { assertAdminPage } from "@/lib/admin";

export default async function Products({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  const db = adminClient()!;
  const { data } = await db.from("products").select(PRODUCT_SELECT).order("sort");
  const rows = ((data ?? []) as unknown as ProductRow[]).map((r) => ({ ...mapProduct(r, true), active: r.active }));
  return (
    <>
      <PageHead title="Products" sub="Click a product to edit details, photos, prices and stock." action={<LinkBtn href="/admin/products/new">+ New product</LinkBtn>} />
      <Flash ok={sp.ok} error={sp.error} />
      <Panel>
        {rows.length ? (
          <ul className="divide-y divide-line">
            {rows.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 py-3 hover:bg-cream/40">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream">{p.image && <Image src={p.image} alt="" fill sizes="56px" className="object-cover" unoptimized={p.image.startsWith("http")} />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2"><b className="text-forest">{p.name}</b>
                      {!p.active && <Badge>Hidden</Badge>}{p.featured && <Badge tone="bg-gold-light text-forest-ink">Featured</Badge>}{p.bestseller && <Badge tone="bg-forest-soft text-forest">Bestseller</Badge>}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-muted">{CATEGORY_LABEL[p.category]} · {p.variants.map((v) => `${v.label}: ${v.pricePaise === null ? "no price" : rupees(v.pricePaise)} (${v.stock})`).join(" · ")}</span>
                  </span>
                  <span className="text-muted">→</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <Empty>No products yet. Run supabase/seed.sql or add one.</Empty>}
      </Panel>
    </>
  );
}
