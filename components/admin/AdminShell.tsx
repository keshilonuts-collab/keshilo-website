"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CloseIcon, MenuIcon } from "../Icons";

const NAV: Array<[string, string, string]> = [
  ["/admin", "Overview", "◧"],
  ["/admin/orders", "Orders", "▤"],
  ["/admin/products", "Products", "◉"],
  ["/admin/inventory", "Inventory", "▦"],
  ["/admin/customers", "Customers", "◍"],
  ["/admin/coupons", "Coupons", "%"],
  ["/admin/banners", "Banners", "▭"],
  ["/admin/reels", "Instagram", "▶"],
  ["/admin/reviews", "Reviews", "★"],
  ["/admin/enquiries", "Bulk enquiries", "✉"],
  ["/admin/blog", "Blog", "✎"],
  ["/admin/settings", "Settings", "⚙"],
  ["/admin/logs", "Activity log", "≡"],
];

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  const nav = (
    <nav aria-label="Admin" className="flex flex-col gap-0.5 p-3">
      {NAV.map(([href, label, icon]) => (
        <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition ${active(href) ? "bg-gold/20 text-gold-light" : "text-cream/75 hover:bg-white/5 hover:text-cream"}`}>
          <span className="w-5 text-center text-[15px] opacity-80" aria-hidden="true">{icon}</span>{label}
        </Link>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen bg-[#F4F1E8] lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-forest-deep lg:flex">
        <Link href="/admin" className="border-b border-white/10 px-5 py-5"><span className="font-display text-lg font-bold tracking-wider text-gold-light">KESHILO</span><span className="block text-[11px] uppercase tracking-[0.3em] text-cream/50">Admin panel</span></Link>
        <div className="flex-1 overflow-y-auto">{nav}</div>
        <div className="border-t border-white/10 p-4 text-[12px] text-cream/60"><p className="truncate">{email}</p><Link href="/" className="mt-1 inline-block text-gold-light hover:underline">← View store</Link></div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between bg-forest-deep px-4 py-3 lg:hidden">
        <button onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full text-cream" aria-label="Open admin menu"><MenuIcon className="h-6 w-6" /></button>
        <span className="font-display font-bold tracking-wider text-gold-light">KESHILO ADMIN</span>
        <Link href="/" className="text-[13px] text-cream/80">Store</Link>
      </header>
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <button tabIndex={open ? 0 : -1} className={`absolute inset-0 bg-black/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} aria-label="Close menu" />
        <div className={`absolute left-0 top-0 h-full w-72 overflow-y-auto bg-forest-deep transition-transform ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><span className="font-display font-bold text-gold-light">Menu</span><button tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center text-cream" aria-label="Close"><CloseIcon /></button></div>
          {nav}
          <p className="truncate px-6 py-4 text-[12px] text-cream/50">{email}</p>
        </div>
      </div>

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}
