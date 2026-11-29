import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { instagramUrl, whatsappUrl } from "@/lib/config";
import { InstagramIcon, PhoneIcon, WhatsAppIcon } from "@/components/Icons";
import { Breadcrumbs } from "@/components/Seo";

export const metadata: Metadata = { title: "Contact", description: "Call, WhatsApp or email Keshilo Nuts for orders and bulk gifting.", alternates: { canonical: "/contact" } };
export const revalidate = 300;

export default async function ContactPage() {
  const s = await getSettings();
  const items = [
    { t: "WhatsApp", v: s.phone, href: whatsappUrl(s.whatsapp, "Hi Keshilo Nuts!"), icon: <WhatsAppIcon className="h-6 w-6" /> },
    { t: "Call", v: s.phone, href: `tel:${s.phone.replace(/\s/g, "")}`, icon: <PhoneIcon className="h-6 w-6" /> },
    { t: "Email", v: s.email, href: `mailto:${s.email}`, icon: <span className="text-xl">@</span> },
    { t: "Instagram", v: `@${s.instagram}`, href: instagramUrl(s.instagram), icon: <InstagramIcon className="h-6 w-6" /> },
  ];
  return (
    <section className="wrap max-w-3xl py-12">
      <Breadcrumbs className="mb-4" items={[{ name: "Contact", href: "/contact" }]} />
      <p className="eyebrow">Help &amp; support</p>
      <h1 className="h-display mt-3 text-4xl">We’re a message away</h1>
      <p className="mt-3 text-muted">Questions about an order, bulk gifting or wholesale? Reach us on any of these.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map((i) => (
          <a key={i.t} href={i.href} target={i.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="card flex items-center gap-4 p-5 transition hover:border-gold">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest text-gold-light">{i.icon}</span>
            <span><span className="block text-[13px] font-semibold text-muted">{i.t}</span><span className="block break-words font-semibold text-forest">{i.v}</span></span>
          </a>
        ))}
      </div>
      {s.address && <p className="mt-8 text-[14px] text-muted"><b className="text-forest">Address:</b> {s.address}</p>}
    </section>
  );
}
