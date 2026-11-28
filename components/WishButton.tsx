"use client";
import { useCart } from "./cart/CartProvider";
import { HeartIcon } from "./Icons";

export function WishButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const { wishlist, toggleWish } = useCart();
  const on = wishlist.includes(slug);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(slug); }}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className={`grid h-10 w-10 place-items-center rounded-full bg-white/90 text-forest shadow-sm transition hover:scale-105 ${on ? "text-red-600" : ""} ${className}`}
    >
      <HeartIcon filled={on} />
    </button>
  );
}
