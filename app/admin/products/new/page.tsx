import Link from "next/link";
import { Flash, PageHead, Panel } from "@/components/admin/ui";
import { ProductFields } from "@/components/admin/ProductFields";
import { Submit } from "@/components/admin/Submit";
import { createProduct } from "../actions";
import { assertAdminPage } from "@/lib/admin";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await assertAdminPage();
  const sp = await searchParams;
  return (
    <>
      <Link href="/admin/products" className="text-[14px] text-muted hover:text-forest">← Products</Link>
      <PageHead title="New product" />
      <Flash error={sp.error} />
      <Panel><form action={createProduct} className="space-y-5"><ProductFields isNew /><Submit>Create product</Submit></form></Panel>
    </>
  );
}
