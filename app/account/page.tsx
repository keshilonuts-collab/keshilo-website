import type { Metadata } from "next";
import Link from "next/link";
import { currentUser, isAdmin, serverClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { rupees } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { STATUS_LABEL, STATUS_TONE, type OrderStatus } from "@/lib/order-status";
import { Suspense } from "react";
import { AuthForm } from "./AuthForm";
import { SignOut } from "./SignOut";

export const metadata: Metadata = { title: "My account", description: "Sign in to see your Keshilo Nuts orders, saved addresses and profile.", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (!supabaseConfigured) {
    const s = await getSettings();
    return (
      <section className="wrap max-w-xl py-14 text-center">
        <h1 className="h-display text-3xl">My account</h1>
        <p className="mt-3 text-muted">Accounts will be available soon. For order updates, WhatsApp us at {s.phone}.</p>
        <Link href="/track" className="btn-outline mt-6">Track an order</Link>
      </section>
    );
  }
  const user = await currentUser();
  if (!user) {
    return (
      <section className="wrap max-w-md py-14">
        <h1 className="h-display text-center text-3xl">Welcome to Keshilo</h1>
        <p className="mt-2 text-center text-muted">Sign in to see your orders, save addresses and check out faster.</p>
        <Suspense><AuthForm /></Suspense>
      </section>
    );
  }

  const sb = (await serverClient())!;
  const [{ data: orders }, { data: profile }, admin] = await Promise.all([
    sb.from("orders").select("order_number,status,total_paise,created_at,order_items(name,label,qty)").order("created_at", { ascending: false }).limit(50),
    sb.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    isAdmin(),
  ]);
  const first = (profile?.full_name || String(user.user_metadata?.full_name ?? "")).split(" ")[0];

  return (
    <section className="wrap max-w-3xl py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="h-display mt-2 text-3xl">Hello{first ? `, ${first}` : ""}</h1>
          <p className="text-[14px] text-muted">{user.email}</p>
        </div>
        <div className="flex gap-2">
          {admin && <Link href="/admin" className="btn-gold">Admin panel</Link>}
          <SignOut />
        </div>
      </div>
      <nav className="mt-6 grid grid-cols-3 gap-2 text-center text-[14px] font-semibold" aria-label="Account">
        <Link href="/account/profile" className="card px-3 py-4 text-forest hover:border-forest">Profile</Link>
        <Link href="/account/addresses" className="card px-3 py-4 text-forest hover:border-forest">Addresses</Link>
        <Link href="/wishlist" className="card px-3 py-4 text-forest hover:border-forest">Wishlist</Link>
      </nav>
      <h2 className="h-display mt-10 text-xl">My orders</h2>
      {!orders?.length ? (
        <div className="card mt-4 p-8 text-center">
          <p className="text-muted">No orders yet.</p>
          <Link href="/shop" className="btn-primary mt-4">Start shopping</Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {orders.map((o) => (
            <li key={o.order_number}>
              <Link href={`/account/orders/${o.order_number}`} className="card block p-5 transition hover:border-forest">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-forest">Order #{o.order_number}</p>
                  <span className={`rounded-full px-3 py-1 text-[12px] font-semibold ${STATUS_TONE[o.status as OrderStatus]}`}>{STATUS_LABEL[o.status as OrderStatus] ?? o.status}</span>
                </div>
                <p className="mt-1 text-[13px] text-muted">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {rupees(o.total_paise)}</p>
                <p className="mt-2 line-clamp-1 text-[14px]">{(o.order_items as Array<{ name: string; label: string; qty: number }>).map((i) => `${i.name} ${i.label} × ${i.qty}`).join(", ")}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
