import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adminClient } from "@/lib/supabase/server";
import { PRODUCT_SELECT, type ProductRow } from "@/lib/catalog";
import { Badge, Field, Flash, PageHead, Panel } from "@/components/admin/ui";
import { ProductFields } from "@/components/admin/ProductFields";
import { Submit } from "@/components/admin/Submit";
import { addImage, deleteVariant, imageAction, saveVariant, saveVariantsBulk, updateProduct } from "../actions";
import { assertAdminPage } from "@/lib/admin";

const r = (p: number | null) => (p === null ? "" : String(p / 100));

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  await assertAdminPage();
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data } = await adminClient()!.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as unknown as ProductRow;
  const variants = [...p.product_variants].sort((a, b) => a.sort - b.sort);

  return (
    <>
      <Link href="/admin/products" className="text-[14px] text-muted hover:text-forest">← Products</Link>
      <PageHead title={p.name} sub={`/product/${p.slug}`} action={<Link href={`/product/${p.slug}`} target="_blank" className="btn-outline min-h-[42px] px-5 text-[14px]">View in store ↗</Link>} />
      <Flash ok={sp.ok} error={sp.error} />

      <Panel title="Pack sizes, prices & stock" className="mb-6">
        <p className="mb-4 text-[13px] text-muted">Prices in rupees. Fill in all sizes, then press <b>Save all pack sizes</b> once. Leave price empty to show “Price on request”. Customers can only buy packs that have a price and stock.</p>
        <div className="space-y-3">
          {variants.length > 0 && (
            <form action={saveVariantsBulk} className="space-y-3">
              <input type="hidden" name="return" value={`/admin/products/${p.id}`} />
              {variants.map((v) => (
                <div key={v.id} className="grid grid-cols-2 items-end gap-3 rounded-xl border border-line p-3 sm:grid-cols-4 lg:grid-cols-[90px_1.3fr_1fr_1fr_90px_70px_auto]">
                  <input type="hidden" name="ids" value={v.id} />
                  <Field label="Size" name={`label_${v.id}`} defaultValue={v.label} required maxLength={20} />
                  <Field label="SKU" name={`sku_${v.id}`} defaultValue={v.sku} required maxLength={40} className="font-mono" />
                  <Field label="Price ₹" name={`price_${v.id}`} defaultValue={r(v.price_paise)} inputMode="decimal" placeholder="—" />
                  <Field label="MRP ₹" name={`mrp_${v.id}`} defaultValue={r(v.mrp_paise)} inputMode="decimal" placeholder="—" />
                  <Field label="Stock" name={`stock_${v.id}`} type="number" min={0} defaultValue={v.stock} />
                  <Field label="Order" name={`sort_${v.id}`} type="number" min={0} max={99} defaultValue={v.sort} />
                  <label className="flex min-h-[44px] items-center gap-1.5 text-[13px]"><input type="checkbox" name={`active_${v.id}`} defaultChecked={v.active} className="accent-[#173A26]" />On</label>
                </div>
              ))}
              <div className="sticky bottom-3 z-10 flex justify-end">
                <Submit className="shadow-lg">Save all pack sizes</Submit>
              </div>
            </form>
          )}
          {variants.map((v) => (
            <form key={`d-${v.id}`} action={deleteVariant} className="hidden" id={`del-${v.id}`}><input type="hidden" name="product_id" value={p.id} /><input type="hidden" name="variant_id" value={v.id} /></form>
          ))}
          <details className="rounded-xl border border-dashed border-line p-3">
            <summary className="cursor-pointer text-[14px] font-semibold text-forest">+ Add a pack size</summary>
            <form action={saveVariant} className="mt-3 grid grid-cols-2 items-end gap-3 sm:grid-cols-4 lg:grid-cols-[90px_1.3fr_1fr_1fr_90px_70px_auto]">
              <input type="hidden" name="product_id" value={p.id} />
              <Field label="Size" name="label" required placeholder="500 g" maxLength={20} />
              <Field label="SKU" name="sku" required placeholder={`KN-${p.category.slice(0, 3).toUpperCase()}-500G`} maxLength={40} />
              <Field label="Price ₹" name="price" inputMode="decimal" />
              <Field label="MRP ₹" name="mrp" inputMode="decimal" />
              <Field label="Stock" name="stock" type="number" min={0} defaultValue={0} />
              <Field label="Order" name="sort" type="number" min={0} max={99} defaultValue={variants.length} />
              <div className="flex items-center gap-2"><label className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" name="active" defaultChecked className="accent-[#173A26]" />On</label><Submit>Add</Submit></div>
            </form>
          </details>
          {variants.length > 0 && (
            <details className="text-[13px] text-muted"><summary className="cursor-pointer">Delete a pack size…</summary>
              <div className="mt-2 flex flex-wrap gap-2">
                {variants.map((v) => <button key={v.id} form={`del-${v.id}`} className="rounded-full border border-red-200 px-3 py-1.5 text-red-700 hover:bg-red-50">Delete {v.label}</button>)}
              </div>
              <p className="mt-2">Tip: turning a size “Off” hides it without deleting. Past orders are not affected either way.</p>
            </details>
          )}
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Details">
          <form action={updateProduct} className="space-y-5">
            <input type="hidden" name="id" value={p.id} />
            <ProductFields p={p} />
            <Submit>Save details</Submit>
          </form>
        </Panel>
        <Panel title="Photos">
          <ul className="grid grid-cols-3 gap-2">
            {p.images.map((src, i) => (
              <li key={src} className="relative">
                <div className="relative aspect-square overflow-hidden rounded-xl border border-line bg-cream"><Image src={src} alt="" fill sizes="120px" className="object-cover" unoptimized={src.startsWith("http")} /></div>
                {i === 0 && <span className="absolute left-1 top-1"><Badge tone="bg-forest text-cream">Main</Badge></span>}
                <div className="mt-1 flex justify-between text-[12px]">
                  {i > 0 ? <form action={imageAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="url" value={src} /><input type="hidden" name="op" value="main" /><button className="font-semibold text-forest">Make main</button></form> : <span />}
                  <form action={imageAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="url" value={src} /><input type="hidden" name="op" value="remove" /><button className="font-semibold text-red-700">Remove</button></form>
                </div>
              </li>
            ))}
          </ul>
          <form action={addImage} className="mt-4 space-y-3 border-t border-line pt-4">
            <input type="hidden" name="id" value={p.id} />
            <div><label className="label" htmlFor="img-file">Upload photo (JPG, PNG, WebP · max 5 MB)</label><input id="img-file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-[14px]" /></div>
            <Field label="…or image link (https://)" name="url" maxLength={400} />
            <Submit>Add photo</Submit>
          </form>
        </Panel>
      </div>
    </>
  );
}
