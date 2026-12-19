"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Brand from "./Brand";
import NetworkBrand from "./NetworkBrand";
import catalog from "../data/catalog.json";
import { useCart } from "../lib/cart";
export default function Navigation() {
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const dropdown = useRef<HTMLDetailsElement>(null);
  const count = useCart().reduce((n, l) => n + l.quantity, 0);
  const close = () => {
    setOpen(false);
    if (dropdown.current) dropdown.current.open = false;
  };
  return (
    <header
      className={pathname.startsWith('/tg-networking/account')?'site-header portal-header':'site-header'}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          close();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="shell nav-row">
        <Link href="/" aria-label="Toronto Gadgets home" onClick={close}>
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <details
            className="technology-menu"
            ref={dropdown}
            onKeyDown={(e) => {
              if (e.key === "Escape" && dropdown.current) {
                dropdown.current.open = false;
                dropdown.current.querySelector("summary")?.focus();
              }
            }}
          >
            <summary>
              Technology <span aria-hidden="true">⌄</span>
            </summary>
            <div>
              {catalog.map((c) => (
                <Link key={c.slug} href={`/${c.slug}`} onClick={close}>
                  {c.title} ↗
                </Link>
              ))}
              <Link href="/contact?mode=custom" onClick={close}>
                Request your own item ↗
              </Link>
            </div>
          </details>
          <Link href="/shop" aria-current={pathname.startsWith("/shop") ? "page" : undefined} onClick={close}>
            Shop inventory
          </Link>
          <Link href="/blog" aria-current={pathname.startsWith("/blog") ? "page" : undefined} onClick={close}>
            Guides
          </Link>
          <Link
            href="/services"
            aria-current={pathname === "/services" ? "page" : undefined}
            onClick={close}
          >
            Sourcing services
          </Link>
          <Link
            href="/about"
            aria-current={pathname === "/about" ? "page" : undefined}
            onClick={close}
          >
            About us
          </Link>
          <Link href="/tg-networking" className="network-nav" aria-label="TG Networking" aria-current={pathname.startsWith('/tg-networking')?'page':undefined} onClick={close}><NetworkBrand /></Link>
          <Link href="/cart" className="cart-pill" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} aria-current={pathname.startsWith("/cart") ? "page" : undefined} onClick={close}>
            Cart <em key={count} className={count ? "bump" : undefined}>{count || ""}</em>
          </Link>
          <Link className="button" href="/contact" onClick={close}>
            Business quote ↗
          </Link>
        </nav>
        <Link href="/cart" className="cart-pill mobile-cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={close}>
          Cart <em>{count || ""}</em>
        </Link>
        <button
          ref={menuButton}
          className="menu-toggle"
          aria-controls={open ? "mobile-nav" : undefined}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close ×" : "Menu ☰"}
        </button>
      </div>
      {open && (
        <nav
          className="mobile-nav shell"
          id="mobile-nav"
          aria-label="Mobile navigation"
        >
          <Link href="/shop" className="mobile-primary" onClick={close}>For individuals: shop our inventory ↗</Link>
          <Link href="/contact" className="mobile-primary" onClick={close}>For businesses: get a quote ↗</Link>
          <Link href="/cart" onClick={close}>Cart ({count}) ↗</Link>
          {catalog.map((c) => (
            <Link key={c.slug} href={`/${c.slug}`} onClick={close}>
              {c.title} ↗
            </Link>
          ))}
          {[
            ["/services", "Sourcing services"],
            ["/about", "About us"],
            ["/blog", "Buying guides"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={close}
            >
              {label} ↗
            </Link>
          ))}
          <Link href="/tg-networking" className="network-nav" aria-label="TG Networking" onClick={close}><NetworkBrand /></Link>
        </nav>
      )}
    </header>
  );
}
