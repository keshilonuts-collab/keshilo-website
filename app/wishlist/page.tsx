import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { WishlistClient } from "./WishlistClient";

export const metadata: Metadata = { title: "Wishlist", description: "Dry fruits you saved for later at Keshilo Nuts.", robots: { index: false } };

export default async function WishlistPage() {
  const products = await getProducts();
  return (
    <section className="wrap py-10">
      <p className="eyebrow">Saved for later</p>
      <h1 className="h-display mt-3 text-3xl">Your wishlist</h1>
      <WishlistClient products={products} />
    </section>
  );
}
