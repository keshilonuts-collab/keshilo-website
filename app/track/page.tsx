import type { Metadata } from "next";
import { TrackForm } from "./TrackForm";
import { Breadcrumbs } from "@/components/Seo";

export const metadata: Metadata = { title: "Track your order", description: "Check the status of your Keshilo Nuts order with your order number and mobile number.", alternates: { canonical: "/track" } };

export default function TrackPage() {
  return (
    <section className="wrap max-w-xl py-12">
      <Breadcrumbs className="mb-4" items={[{ name: "Track your order", href: "/track" }]} />
      <p className="eyebrow">Order status</p>
      <h1 className="h-display mt-3 text-3xl">Track your order</h1>
      <p className="mt-2 text-muted">Enter your order number (for example KN1001) and the mobile number you ordered with.</p>
      <TrackForm />
    </section>
  );
}
