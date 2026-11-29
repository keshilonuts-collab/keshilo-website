import type { Metadata } from "next";
import { CheckoutForm, type SavedAddress } from "./CheckoutForm";
import { serverClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Checkout", description: "Review your Keshilo Nuts order and send it on WhatsApp.", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  let addresses: SavedAddress[] = [];
  let email = "";
  const sb = await serverClient();
  if (sb) {
    const { data: u } = await sb.auth.getUser();
    if (u.user) {
      email = u.user.email ?? "";
      const { data } = await sb.from("addresses").select("id,label,name,phone,line1,line2,city,state,pincode,is_default").order("is_default", { ascending: false }).limit(10);
      addresses = (data as SavedAddress[]) ?? [];
    }
  }
  return (
    <section className="wrap py-10">
      <p className="eyebrow">Checkout</p>
      <h1 className="h-display mt-3 text-3xl">Almost yours</h1>
      <CheckoutForm addresses={addresses} accountEmail={email} />
    </section>
  );
}
