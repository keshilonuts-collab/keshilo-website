import { CATEGORIES, COLLECTIONS, NEEDS } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { Check, Field, Select, TextArea } from "./ui";

type P = { name?: string; slug?: string; category?: string; short?: string; description?: string; ingredients?: string; nutrition?: string; allergens?: string; storage_info?: string; sort?: number; featured?: boolean; bestseller?: boolean; active?: boolean; accent?: string; is_new?: boolean; collections?: string[]; needs?: string[] };

export function ProductFields({ p = {}, isNew = false }: { p?: P; isNew?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Product name" name="name" defaultValue={p.name} required maxLength={120} />
      <Field label="URL slug" name="slug" defaultValue={p.slug} required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" hint="e.g. premium-almonds → /product/premium-almonds" />
      <Select label="Category" name="category" defaultValue={p.category ?? "almonds"} options={CATEGORIES.map((c) => [c, CATEGORY_META[c].label])} />
      <Field label="Display order" name="sort" type="number" min={0} max={999} defaultValue={p.sort ?? 0} />
      <Field label="Short line (under the name)" name="short" defaultValue={p.short} maxLength={160} className="sm:col-span-2" />
      <TextArea label="Description" name="description" defaultValue={p.description} maxLength={4000} rows={4} className="sm:col-span-2" />
      <TextArea label="Ingredients (leave empty to hide)" name="ingredients" defaultValue={p.ingredients} maxLength={2000} />
      <TextArea label="Allergen information (leave empty to hide)" name="allergens" defaultValue={p.allergens} maxLength={1000} />
      <TextArea label="Nutrition information (from the pack label)" name="nutrition" defaultValue={p.nutrition} maxLength={3000} />
      <TextArea label="Storage instructions" name="storage_info" defaultValue={p.storage_info} maxLength={1000} />
      {!isNew && <Field label="Card colour" name="accent" type="color" defaultValue={p.accent ?? "#173A26"} className="max-w-[160px]" />}
      <div className="flex flex-wrap gap-x-6 sm:col-span-2">
        <Check label="Visible in store" name="active" defaultChecked={p.active ?? true} />
        <Check label="Featured on homepage" name="featured" defaultChecked={p.featured} />
        <Check label="Bestseller badge" name="bestseller" defaultChecked={p.bestseller} />
        <Check label="New badge" name="is_new" defaultChecked={p.is_new} />
        {isNew && <Check label="Create 50 g / 100 g / 250 g pack sizes" name="default_sizes" defaultChecked />}
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="label">Homepage rows</legend>
        <div className="flex flex-wrap gap-x-6">
          {Object.entries(COLLECTIONS).map(([k, label]) => (
            <label key={k} className="flex min-h-[40px] items-center gap-2 text-[14px]"><input type="checkbox" name="collections" value={k} defaultChecked={p.collections?.includes(k)} className="h-4 w-4 accent-[#173A26]" />{label}</label>
          ))}
        </div>
      </fieldset>
      <fieldset className="sm:col-span-2">
        <legend className="label">Shop by need</legend>
        <div className="flex flex-wrap gap-x-6">
          {Object.entries(NEEDS).map(([k, label]) => (
            <label key={k} className="flex min-h-[40px] items-center gap-2 text-[14px]"><input type="checkbox" name="needs" value={k} defaultChecked={p.needs?.includes(k)} className="h-4 w-4 accent-[#173A26]" />{label}</label>
          ))}
        </div>
      </fieldset>
      <p className="text-[12px] text-muted sm:col-span-2">Only write ingredients, nutrition and claims that are printed on the real pack.</p>
    </div>
  );
}
