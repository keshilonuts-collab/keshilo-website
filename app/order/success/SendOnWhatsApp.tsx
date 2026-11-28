"use client";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/Icons";

export function SendOnWhatsApp({ orderNo, fallback }: { orderNo: string; fallback: string }) {
  const [url, setUrl] = useState(fallback);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`keshilo-wa-${orderNo}`);
      if (saved && saved.startsWith("https://wa.me/")) setUrl(saved);
    } catch { /* ignore */ }
  }, [orderNo]);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="btn mt-6 w-full bg-[#25D366] text-[16px] text-white hover:brightness-95 sm:w-auto sm:px-10">
      <WhatsAppIcon className="h-6 w-6" /> Send order on WhatsApp
    </a>
  );
}
