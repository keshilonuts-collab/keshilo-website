import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, serverClient } from "@/lib/supabase/server";
import { saveProfile } from "../actions";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Profile({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const user = await currentUser();
  if (!user) redirect("/account");
  const sb = (await serverClient())!;
  const { data: p } = await sb.from("profiles").select("full_name,phone").eq("id", user.id).maybeSingle();
  return (
    <section className="wrap max-w-lg py-12">
      <Link href="/account" className="text-[14px] text-muted hover:text-forest">← My account</Link>
      <h1 className="h-display mt-3 text-3xl">Profile</h1>
      {sp.ok && <p className="mt-4 rounded-xl bg-forest-soft p-3 text-[14px] text-forest" role="status">Saved.</p>}
      {sp.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-[14px] text-red-800" role="alert">Enter your name and a valid 10-digit mobile number.</p>}
      <form action={saveProfile} className="card mt-6 space-y-4 p-5">
        <div><label className="label" htmlFor="p-name">Full name</label><input id="p-name" name="full_name" defaultValue={p?.full_name ?? ""} required maxLength={80} className="field" /></div>
        <div><label className="label" htmlFor="p-phone">Mobile number</label><input id="p-phone" name="phone" defaultValue={p?.phone ?? ""} maxLength={14} inputMode="tel" className="field" /></div>
        <div><p className="label">Email</p><p className="text-[15px]">{user.email}</p></div>
        <button className="btn-primary">Save</button>
      </form>
      <p className="mt-4 text-[13px] text-muted">To change your password, sign out and use “Forgot password” on the sign-in page.</p>
    </section>
  );
}
