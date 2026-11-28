import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, serverClient } from "@/lib/supabase/server";
import { deleteAddress, saveAddress } from "../actions";

export const metadata: Metadata = { title: "Saved addresses", robots: { index: false } };
export const dynamic = "force-dynamic";

const F = [
  ["label", "Label (Home, Office…)", true], ["name", "Full name", true], ["phone", "Mobile number", true], ["line1", "House no., street", true],
  ["line2", "Area, landmark", false], ["city", "City", true], ["state", "State", true], ["pincode", "PIN code", true],
] as const;

export default async function Addresses({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  if (!(await currentUser())) redirect("/account");
  const sb = (await serverClient())!;
  const { data } = await sb.from("addresses").select("*").order("is_default", { ascending: false }).order("created_at");
  const list = (data ?? []) as Array<Record<string, string | boolean>>;
  return (
    <section className="wrap max-w-3xl py-12">
      <Link href="/account" className="text-[14px] text-muted hover:text-forest">← My account</Link>
      <h1 className="h-display mt-3 text-3xl">Saved addresses</h1>
      {sp.ok && <p className="mt-4 rounded-xl bg-forest-soft p-3 text-[14px] text-forest" role="status">Address saved.</p>}
      {sp.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-[14px] text-red-800" role="alert">{sp.error}</p>}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {list.map((a) => (
          <li key={String(a.id)} className="card p-4 text-[14px]">
            <p className="font-semibold text-forest">{String(a.label)} {a.is_default && <span className="ml-1 rounded-full bg-gold-light px-2 py-0.5 text-[11px]">Default</span>}</p>
            <p className="mt-1 text-muted">{String(a.name)}, {String(a.phone)}<br />{[a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(", ")}</p>
            <form action={deleteAddress} className="mt-3"><input type="hidden" name="id" value={String(a.id)} /><button className="text-[13px] font-semibold text-red-700 hover:underline">Delete</button></form>
          </li>
        ))}
      </ul>
      <form action={saveAddress} className="card mt-8 grid grid-cols-2 gap-4 p-5">
        <h2 className="col-span-2 font-display text-lg font-bold text-forest">Add an address</h2>
        {F.map(([id, label, req]) => (
          <div key={id} className={id === "line1" || id === "line2" ? "col-span-2" : "col-span-2 sm:col-span-1"}>
            <label htmlFor={`a-${id}`} className="label">{label}</label>
            <input id={`a-${id}`} name={id} required={req} maxLength={160} className="field" />
          </div>
        ))}
        <label className="col-span-2 flex items-center gap-2 text-[14px]"><input type="checkbox" name="is_default" className="accent-[#173A26]" /> Make this my default address</label>
        <button className="btn-primary col-span-2 sm:col-span-1">Save address</button>
      </form>
    </section>
  );
}
