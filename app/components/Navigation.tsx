"use client";
// Site header: "Shop online / Business quotes" strip, one short menu row that stays on screen with search and
// the cart, and a For business menu that keeps every B2B page. On phones a search row sits under the
// menu row; once it scrolls away, a search field takes the place of the shop name (same height, no jump).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Brand from "./Brand";
import Icon from "./Icon";
import catalog from "../data/catalog.json";
import { useCart } from "../lib/cart";
import { DEPARTMENTS } from "../lib/shop";

const SHOP_LINKS: [string, string][] = [["/find", "Find your laptop"], ["/powerful-laptops", "Powerful laptops by work"], ["/software", "Will it run my software?"], ["/shop", "Everything"], ["/used", "Used laptops"], ...DEPARTMENTS.map((d) => [`/shop?dept=${d.key}`, d.label] as [string, string]), ["/request", "Can’t find it? Ask us"]];
const BUSINESS: [string, string][] = [
  ["/quote", "Instant quote (PDF)"],
  ["/contact#business", "Get a business quote"],
  ["/contact?mode=custom#business", "Request your own item"],
  ["/services", "Sourcing services"],
  ["/office-computer-care", "Monthly office care"],
  ["/laptops-for-it-companies", "For IT companies"],
  ["/sell-laptops-toronto", "Sell us your old computers"],
  ["/repairs#business", "Repairs & IT setup"],
  ...catalog.map((c) => [`/${c.slug}`, c.title] as [string, string]),
  ["/tg-networking", "TG Networking"],
  ["/about", "About us"],
];

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const menuButton = useRef<HTMLButtonElement>(null);
  const shopMenu = useRef<HTMLDetailsElement>(null);
  const bizMenu = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 150);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  const forBusiness = BUSINESS.some(([href]) => pathname === href.split(/[?#]/)[0] && pathname !== "/repairs" && pathname !== "/about");
  const count = useCart().reduce((n, l) => n + l.quantity, 0);
  const close = () => {
    setOpen(false);
    [shopMenu, bizMenu].forEach((m) => m.current && (m.current.open = false));
  };
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    close();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
  };
  const escMenu = (m: React.RefObject<HTMLDetailsElement | null>) => (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && m.current) { m.current.open = false; m.current.querySelector("summary")?.focus(); }
  };
  const onlyOne = (m: React.RefObject<HTMLDetailsElement | null>) => () => {
    [shopMenu, bizMenu].forEach((o) => o !== m && o.current && (o.current.open = false));
  };
  const cartLabel = `Cart, ${count} ${count === 1 ? "item" : "items"}`;
  const searchBox = (id: string) => (
    <form className="tg-search" role="search" onSubmit={search}>
      <Icon name="search" size={17} />
      <label htmlFor={id} className="sr-only">Search the shop</label>
      <input id={id} type="search" placeholder={id === "tg-search-mini" ? "Search" : "Search the shop"} value={q} onChange={(e) => setQ(e.target.value)} />
    </form>
  );
  const portal = pathname.startsWith("/tg-networking/account");
  return (
    <>
    <nav className="tg-two" aria-label="Who are you shopping for?">
      <Link href="/shop" className={forBusiness ? undefined : "on"} onClick={close}>Shop online</Link>
      <Link href="/contact#business" className={forBusiness ? "on" : undefined} onClick={close}>Business quotes</Link>
    </nav>
    <header
      className={`tg-hdr${portal ? " portal-header" : ""}${scrolled ? " scrolled" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) { close(); menuButton.current?.focus(); }
      }}
    >
      <div className="shell tg-row">
        <Link href="/" aria-label="Toronto Gadgets home" onClick={close} className="tg-logo">
          <Brand />
        </Link>
        {scrolled && <div className="tg-mini">{searchBox("tg-search-mini")}</div>}
        <nav className="tg-nav" aria-label="Main navigation">
          <details className="tg-dd" ref={shopMenu} onKeyDown={escMenu(shopMenu)} onToggle={onlyOne(shopMenu)}>
            <summary aria-current={pathname.startsWith("/shop") ? "page" : undefined}>Shop <span aria-hidden="true">▾</span></summary>
            <div>{SHOP_LINKS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}</div>
          </details>
          <Link href="/repairs" aria-current={pathname.startsWith("/repairs") ? "page" : undefined} onClick={close}>Repairs</Link>
          <Link href="/blog" aria-current={pathname.startsWith("/blog") ? "page" : undefined} onClick={close}>Guides</Link>
        </nav>
        {searchBox("tg-search-desktop")}
        <details className="tg-dd tg-biz" ref={bizMenu} onKeyDown={escMenu(bizMenu)} onToggle={onlyOne(bizMenu)}>
          <summary>For business <span aria-hidden="true">▾</span></summary>
          <div>{BUSINESS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}</div>
        </details>
        <Link href="/cart" className="tg-cart" aria-label={cartLabel} aria-current={pathname.startsWith("/cart") ? "page" : undefined} onClick={close}>
          <Icon name="bag" size={19} /><span className="t">Cart</span> <em key={count} className={count ? "bump" : undefined}>{count}</em>
        </Link>
        <button
          ref={menuButton}
          className="tg-menu-btn"
          aria-controls={open ? "mobile-nav" : undefined}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <span aria-hidden="true" className="x">×</span> : <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>}
        </button>
      </div>
      {open && (
        <nav className="tg-mnav shell" id="mobile-nav" aria-label="Mobile navigation">
          <Link href="/repairs" onClick={close}><b>Repairs &amp; upgrades</b></Link>
          <Link href="/repairs/house-calls-for-seniors-toronto" onClick={close}>House calls for seniors</Link>
          <p className="h">Shop</p>
          {SHOP_LINKS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
          <Link href="/blog" onClick={close}>Buying guides</Link>
          <Link href="/contact" onClick={close}>Contact us</Link>
          <Link href="/cart" onClick={close}>Cart ({count})</Link>
          <p className="h">For business</p>
          {BUSINESS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
        </nav>
      )}
    </header>
    {!portal && <div className="shell tg-find-row">{searchBox("tg-search-row")}</div>}
    </>
  );
}
