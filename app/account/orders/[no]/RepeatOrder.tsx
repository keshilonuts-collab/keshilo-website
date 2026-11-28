"use client";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";

export function RepeatOrder({ items }: { items: Array<{ sku: string; qty: number }> }) {
  const { add, setOpen } = useCart();
  const [msg, setMsg] = useState("");
  return (
    <div className="mt-6">
      <button className="btn-primary" onClick={() => {
        const ok = items.filter((i) => add(i.sku, i.qty, false)).length;
        setMsg(ok === items.length ? "" : ok ? "Some items are unavailable right now; the rest were added." : "These items are not available right now.");
        if (ok) setOpen(true);
      }}>Order again</button>
      {msg && <p className="mt-2 text-[14px] text-muted" role="status">{msg}</p>}
    </div>
  );
}
