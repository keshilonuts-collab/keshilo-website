import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { whatsappUrl } from "@/lib/config";
import { SendOnWhatsApp } from "./SendOnWhatsApp";

export const metadata: Metadata = { title: "Order placed", description: "Thank you for ordering from Keshilo Nuts.", robots: { index: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ no?: string; via?: string }> }) {
  const { no, via } = await searchParams;
  const orderNo = (no ?? "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 20);
  const s = await getSettings();
  const wa = via === "whatsapp";
  return (
    <section className="wrap max-w-xl py-16 text-center">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-forest text-cream">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
      </div>
      {wa ? (
        <>
          <h1 className="h-display mt-6 text-3xl">One last step</h1>
          <p className="mt-2 text-muted">Your order {orderNo && <b className="text-forest">#{orderNo}</b>} is saved. Send it to us on WhatsApp so we can confirm it and share payment details.</p>
          <SendOnWhatsApp orderNo={orderNo} fallback={whatsappUrl(s.whatsapp, `Hello Keshilo Nuts! I placed order ${orderNo} on the website.`)} />
        </>
      ) : (
        <>
          <h1 className="h-display mt-6 text-3xl">Thank you!</h1>
          <p className="mt-2 text-muted">Your order {orderNo && <b className="text-forest">#{orderNo}</b>} is confirmed. We’ll pack it soon and share the tracking details.</p>
        </>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/track" className="btn-outline">Track order</Link>
        <Link href="/shop" className="btn-outline">Continue shopping</Link>
      </div>
      <p className="mt-8 text-[13px] text-muted">Questions? Call or WhatsApp {s.phone}</p>
    </section>
  );
}
