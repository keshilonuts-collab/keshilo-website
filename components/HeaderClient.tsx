"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart/CartProvider";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon, PinIcon, HelpIcon } from "./Icons";
import { Logo } from "./Logo";

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-forest-ink">{n > 99 ? "99+" : n}</span>;
}

export function HeaderSearch({ autoFocus = false, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) input.current?.focus(); }, [autoFocus]);
  return (
    <form role="search" className="relative mx-auto w-full max-w-xl" onSubmit={(e) => { e.preventDefault(); onDone?.(); router.push(`/shop?q=${encodeURIComponent(q.trim())}`); }}>
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
      <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search almonds, cashews, combos…" maxLength={60} aria-label="Search products"
        className="h-11 w-full rounded-full border border-white/10 bg-white pl-11 pr-24 text-[16px] text-ink sm:text-[15px] outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30" />
      <button type="submit" className="absolute right-1 top-1 h-9 rounded-full bg-gold px-4 text-[13px] font-semibold text-forest-ink hover:bg-gold-light">Search</button>
    </form>
  );
}

export function HeaderActions() {
  const { count, setOpen, wishlist } = useCart();
  const [search, setSearch] = useState(false);
  const icon = "relative grid h-11 w-11 place-items-center rounded-full text-cream transition hover:bg-white/10";
  return (
    <div className="ml-auto flex items-center gap-0.5 md:ml-0">
      <button className={`${icon} md:hidden`} onClick={() => setSearch(true)} aria-label="Search products"><SearchIcon /></button>
      <Link href="/track" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-cream hover:bg-white/10 lg:flex"><PinIcon className="h-4 w-4" />Track order</Link>
      <Link href="/account" className={`${icon} hidden md:grid`} aria-label="Account"><UserIcon /></Link>
      <Link href="/wishlist" className={`${icon} hidden sm:grid`} aria-label={`Wishlist (${wishlist.length})`}><HeartIcon /><Badge n={wishlist.length} /></Link>
      <button className={icon} onClick={() => setOpen(true)} aria-label={`Cart (${count} items)`}><BagIcon /><Badge n={count} /></button>
      {search && (
        <div className="fixed inset-0 z-50" role="dialog" aria-label="Search">
          <button className="absolute inset-0 bg-forest-ink/50" aria-label="Close search" onClick={() => setSearch(false)} />
          <div className="relative mx-3 mt-3 flex items-center gap-2 rounded-2xl bg-cream-soft p-2 shadow-2xl" onKeyDown={(e) => e.key === "Escape" && setSearch(false)}>
            <HeaderSearch autoFocus onDone={() => setSearch(false)} />
            <button type="button" onClick={() => setSearch(false)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-cream-deep" aria-label="Close"><CloseIcon /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MobileNav({ hasBlog = false }: { hasBlog?: boolean }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const links: Array<[string, string]> = [["/", "Home"], ["/shop", "Shop All"], ["/category/gifting", "Gifting"], ["/category/combos", "Combos"], ["/bulk-order", "Bulk / Corporate Orders"], ...(hasBlog ? [["/blog", "Blog"] as [string, string]] : []), ["/about", "Our Story"], ["/contact", "Contact"]];
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-cream hover:bg-white/10" aria-label="Open menu" aria-expanded={open}><MenuIcon className="h-6 w-6" /></button>
      <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <button tabIndex={open ? 0 : -1} className={`absolute inset-0 bg-forest-ink/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} aria-label="Close menu" />
        <nav className={`absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto bg-forest-deep text-cream shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`} aria-label="Mobile">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <Link href="/" tabIndex={open ? 0 : -1} aria-label="Keshilo Nuts home" onClick={() => setOpen(false)}><Logo size="sm" /></Link>
            <button tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label="Close"><CloseIcon /></button>
          </div>
          <ul className="px-3 py-3 text-[16px] font-semibold">
            {links.map(([href, label]) => <li key={href}><Link tabIndex={open ? 0 : -1} href={href} className="block rounded-xl px-3 py-3 hover:bg-white/5">{label}</Link></li>)}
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
