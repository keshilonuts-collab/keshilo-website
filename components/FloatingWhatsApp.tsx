"use client";
import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/lib/config";
import { useCart } from "./cart/CartProvider";
import { WhatsAppIcon } from "./Icons";

export function FloatingWhatsApp() {
  const { shop } = useCart();
  const path = usePathname();
  if (path.startsWith("/checkout")) return null;
  return (
    <a href={whatsappUrl(shop.whatsapp, "Hi Keshilo Nuts! I have a question.")} target="_blank" rel="noopener noreferrer"
      className="fixed bottom-4 right-3 z-30 grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
      aria-label="Chat with us on WhatsApp">
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
