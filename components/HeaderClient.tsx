"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart/CartProvider";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon, PinIcon, HelpIcon } from "./Icons";
import { CATEGORY_META } from "@/lib/categories";
import { CATEGORIES } from "@/lib/types";

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-forest-ink">{n > 99 ? "99+" : n}</span>;
}

export function HeaderActions() {
  const { count, setOpen, wishlist } = useCart();
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (search) input.current?.focus(); }, [search]);
  const icon = "relative grid h-11 w-11 place-items-center rounded-full text-forest transition hover:bg-cream-deep";
  return (
    <div className="flex items-center justify-end gap-0.5 sm:gap-1">
      <button className={icon} onClick={() => setSearch(true)} aria-label="Search products"><SearchIcon /></button>
      <Link href="/account" className={`${icon} hidden md:grid`} aria-label="Account"><UserIcon /></Link>
      <Link href="/wishlist" className={`${icon} hidden sm:grid`} aria-label={`Wishlist (${wishlist.length})`}><HeartIcon /><Badge n={wishlist.length} /></Link>
      <button className={icon} onClick={() => setOpen(true)} aria-label={`Cart (${count} items)`}><BagIcon /><Badge n={count} /></button>

      {search && (
        <div className="fixed inset-0 z-50" role="dialog" aria-label="Search">
          <button className="absolute inset-0 bg-forest-ink/50" aria-label="Close search" onClick={() => setSearch(false)} />
          <form
            className="relative mx-auto mt-4 flex w-[calc(100%-2rem)] max-w-2xl items-center gap-2 rounded-2xl bg-cream-soft p-2 shadow-2xl"
            onSubmit={(e) => { e.preventDefault(); setSearch(false); router.push(`/shop?q=${encodeURIComponent(q.trim())}`); }}
            onKeyDown={(e) => e.key === "Escape" && setSearch(false)}
          >
            <SearchIcon className="ml-3 h-5 w-5 text-muted" />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search almonds, cashews, dates…" className="h-12 flex-1 bg-transparent text-[16px] outline-none" maxLength={60} aria-label="Search" />
            <button type="submit" className="btn-primary min-h-[44px] px-5">Search</button>
            <button type="button" onClick={() => setSearch(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-cream-deep" aria-label="Close"><CloseIcon /></button>
          </form>
        </div>
      )}
    </div>
  );
}

export function MobileNav({ nav }: { nav: Array<{ href: string; label: string }> }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full text-forest hover:bg-cream-deep" aria-label="Open menu" aria-expanded={open}><MenuIcon className="h-6 w-6" /></button>
      <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <button tabIndex={open ? 0 : -1} className={`absolute inset-0 bg-forest-ink/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} aria-label="Close menu" />
        <nav className={`absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto bg-forest-deep text-cream shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`} aria-label="Mobile">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <span className="font-display text-lg font-bold tracking-wider text-gold-light">KESHILO NUTS</span>
            <button tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label="Close"><CloseIcon /></button>
          </div>
          <ul className="px-3 py-3 text-[17px] font-semibold">
            {nav.map((n) => <li key={n.href}><Link tabIndex={open ? 0 : -1} href={n.href} className="block rounded-xl px-3 py-3.5 hover:bg-white/5">{n.label}</Link></li>)}
          </ul>
          <p className="px-6 pb-2 pt-2 font-display text-[11px] uppercase tracking-[0.3em] text-gold">Shop by category</p>
          <ul className="grid grid-cols-2 gap-2 px-5">
            {CATEGORIES.map((c) => (
              <li key={c}><Link tabIndex={open ? 0 : -1} href={`/category/${c}`} className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-3 text-[14px]"><span className="h-3 w-3 rounded-full ring-1 ring-white/30" style={{ background: CATEGORY_META[c].color }} />{CATEGORY_META[c].label}</Link></li>
            ))}
          </ul>
          <ul className="mt-auto space-y-1 border-t border-white/10 px-3 py-4 text-[15px]">
            <li><Link tabIndex={open ? 0 : -1} href="/account" className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-white/5"><UserIcon />My account</Link></li>
            <li><Link tabIndex={open ? 0 : -1} href="/wishlist" className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-white/5"><HeartIcon />Wishlist</Link></li>
            <li><Link tabIndex={open ? 0 : -1} href="/track" className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-white/5"><PinIcon />Track your order</Link></li>
            <li><Link tabIndex={open ? 0 : -1} href="/contact" className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-white/5"><HelpIcon />Help &amp; support</Link></li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
