import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap py-24 text-center">
      <p className="font-display text-6xl font-bold text-gold">404</p>
      <h1 className="h-display mt-4 text-2xl">This page wandered off</h1>
      <Link href="/shop" className="btn-primary mt-8">Back to the shop</Link>
    </section>
  );
}
