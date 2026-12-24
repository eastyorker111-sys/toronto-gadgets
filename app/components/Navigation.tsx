"use client";
// Site header (Dec 2026 "one look" design): warranty strip, one short menu row with search,
// a For business menu that keeps every B2B page, and the cart.
import Link from "next/link";
import { useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Brand from "./Brand";
import Icon from "./Icon";
import catalog from "../data/catalog.json";
import { useCart } from "../lib/cart";
import { DEPARTMENTS } from "../lib/shop";

const SHOP_LINKS: [string, string][] = [["/find", "Find your laptop"], ["/shop", "Everything"], ...DEPARTMENTS.map((d) => [`/shop?dept=${d.key}`, d.label] as [string, string]), ["/request", "Can’t find it? Ask us"]];
const QUICK: [string, string][] = [["computers", "Computers"], ["audio", "Audio"], ["accessories", "Accessories"]];
const BUSINESS: [string, string][] = [
  ["/contact#business", "Get a business quote"],
  ["/contact?mode=custom#business", "Request your own item"],
  ["/services", "Sourcing services"],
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
      <input id={id} type="search" placeholder="Search the shop" value={q} onChange={(e) => setQ(e.target.value)} />
    </form>
  );
  return (
    <header
      className={pathname.startsWith("/tg-networking/account") ? "tg-hdr portal-header" : "tg-hdr"}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) { close(); menuButton.current?.focus(); }
      }}
    >
      <p className="tg-ann">
        <span>Tested by hand in Toronto</span><i aria-hidden="true">|</i>
        <span><b>15-day warranty</b> on everything</span><i aria-hidden="true">|</i>
        <span>Free pickup · Canada Post tracked shipping</span>
      </p>
      <div className="shell tg-row">
        <Link href="/" aria-label="Toronto Gadgets home" onClick={close} className="tg-logo">
          <Brand />
        </Link>
        <nav className="tg-nav" aria-label="Main navigation">
          <details className="tg-dd" ref={shopMenu} onKeyDown={escMenu(shopMenu)} onToggle={onlyOne(shopMenu)}>
            <summary aria-current={pathname.startsWith("/shop") ? "page" : undefined}>Shop <span aria-hidden="true">▾</span></summary>
            <div>{SHOP_LINKS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}</div>
          </details>
          {QUICK.map(([key, label]) => <Link key={key} href={`/shop?dept=${key}`} onClick={close}>{label}</Link>)}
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
          {searchBox("tg-search-mobile")}
          <Link href="/repairs" onClick={close}><b>Repairs &amp; upgrades</b></Link>
          <p className="h">Shop</p>
          {SHOP_LINKS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
          <Link href="/used" onClick={close}>Shop by model</Link>
          <Link href="/blog" onClick={close}>Buying guides</Link>
          <Link href="/contact" onClick={close}>Contact us</Link>
          <Link href="/cart" onClick={close}>Cart ({count})</Link>
          <p className="h">For business</p>
          {BUSINESS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
        </nav>
      )}
    </header>
  );
}
