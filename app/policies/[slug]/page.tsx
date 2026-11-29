import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getSettings, onlinePaymentsLive } from "@/lib/settings";
import type { StoreSettings } from "@/lib/config";
import { Breadcrumbs } from "@/components/Seo";

/**
 * DRAFT policy text. The owner must review it (with a CA/lawyer if needed)
 * before launch. Razorpay also reviews these pages before activating payments.
 */
type Policy = { title: string; body: (s: StoreSettings, online: boolean) => Array<[string, string]> };
const rs = (p: number) => `₹${(p / 100).toLocaleString("en-IN")}`;

const POLICIES: Record<string, Policy> = {
  shipping: {
    title: "Shipping policy",
    body: (s) => [
      ["Where we deliver", "We deliver across India through courier partners. If your PIN code cannot be served, we will contact you before taking payment, or refund you in full."],
      ["Dispatch time", "Orders are usually packed and dispatched within 1–3 working days after confirmation."],
      ["Delivery charges", s.freeShippingAbovePaise > 0 ? `Delivery is free on orders of ${rs(s.freeShippingAbovePaise)} and above. Below that, a flat fee of ${rs(s.shippingFeePaise)} applies.` : `A flat delivery fee of ${rs(s.shippingFeePaise)} applies.`],
      ["Tracking", "Once your order ships we share the courier name and tracking number. You can also check the status on the Track Your Order page."],
    ],
  },
  refund: {
    title: "Return & refund policy",
    body: (s) => [
      ["Food safety", "Because these are food products, opened packs cannot be returned."],
      ["Damaged or wrong item", `If your order arrives damaged, tampered with or wrong, message us on WhatsApp (${s.phone}) within 48 hours of delivery with photos. We will send a replacement or a refund.`],
      ["Refund timeline", "Approved refunds are sent to the original payment method, usually within 5–7 working days."],
    ],
  },
  cancellation: {
    title: "Cancellation policy",
    body: (s) => [
      ["Before dispatch", `You can cancel an order before it ships. Message us on WhatsApp (${s.phone}) with your order number.`],
      ["After dispatch", "Orders that have already shipped cannot be cancelled. If there is a problem with the delivery, see our return & refund policy."],
      ["Cancelled by us", "If an item becomes unavailable, we will inform you and cancel that item with a full refund of any amount paid for it."],
    ],
  },
  privacy: {
    title: "Privacy policy",
    body: (s, online) => [
      ["What we collect", "Your name, phone number, email (optional) and delivery address, so we can process and deliver your order. If you create an account, we also store your saved addresses and order history."],
      ["Payments", online ? "Online payments are processed by Razorpay. We never see or store your card or UPI details." : "Orders are confirmed on WhatsApp. We never ask for your card details, OTPs or UPI PIN."],
      ["How we use it", "Only to fulfil orders, provide support and, if you subscribe, send updates. We do not sell your data."],
      ["Your choices", `To update or delete your data, email ${s.email}.`],
    ],
  },
  terms: {
    title: "Terms & conditions",
    body: (s) => [
      ["Products", "Product photos are for illustration. Natural products vary slightly in size and colour. Packaging images marked as mockups may differ from the final pack."],
      ["Prices", "All prices are in INR. The price you pay is the price confirmed for your order."],
      ["Orders", "An order is final only after we confirm it. We may cancel an order if an item is out of stock or a price was shown in error, with a full refund of any amount paid."],
      ["Contact", `For any questions, email ${s.email} or call ${s.phone}.`],
    ],
  },
};

// Turns the shop phone number and email inside policy text into tap-to-call / tap-to-email links.
function linkify(text: string, s: StoreSettings): ReactNode {
  const parts: Array<[string, string]> = [];
  if (s.phone) parts.push([s.phone, `tel:${s.phone.replace(/\s/g, "")}`]);
  if (s.email) parts.push([s.email, `mailto:${s.email}`]);
  let nodes: Array<string | ReactNode> = [text];
  for (const [needle, href] of parts) {
    nodes = nodes.flatMap((n, i): Array<string | ReactNode> => {
      if (typeof n !== "string" || !n.includes(needle)) return [n];
      const bits = n.split(needle);
      return bits.flatMap((b, j) => (j < bits.length - 1 ? [b, <a key={`${needle}-${i}-${j}`} href={href} className="font-semibold text-forest underline">{needle}</a>] : [b]));
    });
  }
  return nodes;
}

export const revalidate = 300;
export function generateStaticParams() { return Object.keys(POLICIES).map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = POLICIES[slug];
  return p ? { title: p.title, description: `${p.title} for Keshilo Nuts: how orders, delivery, returns and your data are handled.`, alternates: { canonical: `/policies/${slug}` } } : {};
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = POLICIES[slug];
  if (!p) notFound();
  const [s, online] = await Promise.all([getSettings(), onlinePaymentsLive()]);
  return (
    <section className="wrap max-w-3xl py-12">
      <Breadcrumbs className="mb-4" items={[{ name: "Policies", href: "/policies/shipping" }, { name: p.title, href: `/policies/${slug}` }]} />
      <h1 className="h-display text-3xl">{p.title}</h1>
      <div className="prose-k mt-4">
        {p.body(s, online).map(([h, t]) => (<div key={h}><h2>{h}</h2><p>{linkify(t, s)}</p></div>))}
        {s.legalName && <p className="mt-8 text-[13px]">This website is operated by {s.legalName}{s.address ? `, ${s.address}` : ""}.</p>}
      </div>
    </section>
  );
}
