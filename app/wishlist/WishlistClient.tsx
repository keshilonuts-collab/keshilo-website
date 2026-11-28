"use client";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export function WishlistClient({ products }: { products: Product[] }) {
  const { wishlist } = useCart();
  const list = wishlist.flatMap((s) => products.filter((p) => p.slug === s));
  if (!list.length) {
    return (
      <div className="card mt-8 p-10 text-center">
        <p className="font-serif text-2xl italic text-forest">No saved items yet</p>
        <p className="mt-2 text-muted">Tap the heart on any product to save it here.</p>
        <Link href="/shop" className="btn-primary mt-5">Browse products</Link>
      </div>
    );
  }
  return <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>;
}
