"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { shippingFor } from "@/lib/config";

export type CatalogItem = {
  sku: string; slug: string; name: string; label: string; image: string; pricePaise: number | null; stock: number;
};
export type ShopInfo = {
  whatsapp: string; shippingFeePaise: number; freeShippingAbovePaise: number; online: boolean; demo: boolean;
  giftBag: { enabled: boolean; paise: number; label: string };
};
type Line = { sku: string; qty: number };
type Row = CatalogItem & { pricePaise: number; qty: number; linePaise: number };

type Ctx = {
  shop: ShopInfo;
  catalog: Map<string, CatalogItem>;
  rows: Row[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (sku: string, qty?: number, openDrawer?: boolean) => boolean;
  notify: (text: string, kind?: "ok" | "error") => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  lines: Line[];
  wishlist: string[];
  toggleWish: (slug: string) => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "keshilo-cart-v2";
const WKEY = "keshilo-wishlist-v1";
const MAX_QTY = 20;

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

export function CartProvider({ catalog, shop, children }: { catalog: CatalogItem[]; shop: ShopInfo; children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string; kind: "ok" | "error" } | null>(null);
  const notify = useCallback((text: string, kind: "ok" | "error" = "ok") => setToast({ id: Date.now(), text, kind }), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  const bySku = useMemo(() => new Map(catalog.map((c) => [c.sku, c])), [catalog]);
  const cap = useCallback((sku: string, q: number) => Math.min(MAX_QTY, bySku.get(sku)?.stock ?? 0, q), [bySku]);

  useEffect(() => {
    const saved = read<Line[]>(KEY, []);
    setLines(saved.filter((l) => { const c = bySku.get(l.sku); return c && c.pricePaise !== null && c.stock > 0; }).map((l) => ({ ...l, qty: Math.max(1, cap(l.sku, l.qty)) })));
    setWishlist(read<string[]>(WKEY, []).filter((s) => typeof s === "string").slice(0, 100));
    setReady(true);
  }, [bySku, cap]);

  useEffect(() => { if (ready) write(KEY, lines); }, [lines, ready]);
  useEffect(() => { if (ready) write(WKEY, wishlist); }, [wishlist, ready]);

  const add = useCallback((sku: string, qty = 1, openDrawer = true) => {
    const c = bySku.get(sku);
    if (!c || c.pricePaise === null || c.stock <= 0) {
      notify(!c || c.pricePaise === null ? "This pack isn’t available online yet. Ask us on WhatsApp." : "Sorry, this pack is out of stock.", "error");
      return false;
    }
    setLines((prev) => {
      const found = prev.find((l) => l.sku === sku);
      if (found) return prev.map((l) => (l.sku === sku ? { ...l, qty: cap(sku, l.qty + qty) } : l));
      return [...prev, { sku, qty: cap(sku, qty) }];
    });
    if (openDrawer) setOpen(true);
    notify(`Added to cart: ${c.name} (${c.label})`);
    return true;
  }, [bySku, cap, notify]);
  const setQty = useCallback((sku: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.sku !== sku) : prev.map((l) => (l.sku === sku ? { ...l, qty: cap(sku, qty) } : l))));
  }, [cap]);
  const remove = useCallback((sku: string) => setLines((prev) => prev.filter((l) => l.sku !== sku)), []);
  const clear = useCallback(() => setLines([]), []);
  const toggleWish = useCallback((slug: string) => {
    const on = wishlist.includes(slug);
    notify(on ? "Removed from wishlist" : "Saved to wishlist");
    setWishlist((w) => (w.includes(slug) ? w.filter((x) => x !== slug) : [slug, ...w]));
  }, [wishlist, notify]);

  const rows: Row[] = lines.flatMap((l) => {
    const c = bySku.get(l.sku);
    return c && c.pricePaise !== null ? [{ ...c, pricePaise: c.pricePaise, qty: l.qty, linePaise: c.pricePaise * l.qty }] : [];
  });
  const subtotal = rows.reduce((s, r) => s + r.linePaise, 0);
  const shipping = shippingFor(subtotal, shop);
  const count = rows.reduce((s, r) => s + r.qty, 0);

  return (
    <CartCtx.Provider value={{ shop, catalog: bySku, rows, count, subtotal, shipping, total: subtotal + shipping, open, setOpen, add, notify, setQty, remove, clear, lines, wishlist, toggleWish }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[72px] z-[80] flex justify-center px-4">
        {toast && (
          <p key={toast.id} role={toast.kind === "error" ? "alert" : "status"}
            className={`toast-in pointer-events-auto max-w-sm rounded-2xl px-4 py-3 text-[14px] font-semibold shadow-2xl ${toast.kind === "error" ? "bg-red-700 text-white" : "bg-forest-deep text-cream"}`}>
            <span className="mr-2">{toast.kind === "error" ? "!" : "✓"}</span>{toast.text}
          </p>
        )}
      </div>
    </CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
