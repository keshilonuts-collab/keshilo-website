import Link from "next/link";
import { HelpIcon, GemIcon, ShieldIcon, TruckIcon, PinIcon } from "./Icons";
import { HeaderActions, MobileNav } from "./HeaderClient";
import { Logo } from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Header({ online, announcement }: { online: boolean; announcement: string }) {
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-forest-deep text-[12px] text-cream/85">
        {announcement ? (
          <p className="wrap py-2 text-center font-medium text-gold-light">{announcement}</p>
        ) : null}
        <div className="wrap hidden items-center justify-between py-2 md:flex">
          <ul className="flex items-center gap-6">
            <li className="flex items-center gap-1.5"><TruckIcon className="h-4 w-4 text-gold" />Pan India Delivery</li>
            {online && <li className="flex items-center gap-1.5"><ShieldIcon className="h-4 w-4 text-gold" />Secure Payments</li>}
            <li className="flex items-center gap-1.5"><GemIcon className="h-4 w-4 text-gold" />Premium Quality</li>
          </ul>
          <ul className="flex items-center gap-5">
            <li><Link href="/track" className="flex items-center gap-1.5 hover:text-gold-light"><PinIcon className="h-4 w-4" />Track Your Order</Link></li>
            <li><Link href="/contact" className="flex items-center gap-1.5 hover:text-gold-light"><HelpIcon className="h-4 w-4" />Help &amp; Support</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-b border-line bg-cream-soft/95 backdrop-blur">
        <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-20">
          <div className="flex items-center">
            <MobileNav nav={NAV} />
            <nav aria-label="Main" className="hidden md:block">
              <ul className="flex items-center gap-6 text-[14px] font-semibold text-forest lg:gap-8">
                {NAV.map((n) => (
                  <li key={n.href}><Link href={n.href} className="relative py-2 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition hover:after:scale-x-100">{n.label}</Link></li>
                ))}
              </ul>
            </nav>
          </div>
          <Link href="/" className="justify-self-center" aria-label="Keshilo Nuts home">
            <span className="md:hidden"><Logo size="sm" /></span>
            <span className="hidden md:inline"><Logo /></span>
          </Link>
          <HeaderActions />
        </div>
      </div>
    </header>
  );
}
