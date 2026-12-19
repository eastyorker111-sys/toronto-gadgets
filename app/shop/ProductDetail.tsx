"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ProductCard, { cartLineFor } from "./ProductCard";
import { addToCart } from "../lib/cart";
import { useLiveShop } from "../lib/useLiveShop";
import { catLabel, conditionBadge, isTested, money, photo, productHref, type ShopItem } from "../lib/shop";
import Icon from "../components/Icon";
import { buyerGuides } from "../blog/buyer-guides";
// Most specific guide first; the grades guide is added for any tested item.
const GUIDE_ORDER = ["thinkpad-t14-vs-x13", "used-surface-pro-buying-guide", "used-mobile-workstation-guide", "buy-used-business-laptop-toronto"];
function guidesFor(p: ShopItem) {
  const main = GUIDE_ORDER.map((s) => buyerGuides.find((g) => g.slug === s)!).find((g) => g.shop.match(p));
  const grades = isTested(p.condition) ? buyerGuides.find((g) => g.slug === "tested-and-used-grades-explained") : undefined;
  return [main, grades].filter((g): g is (typeof buyerGuides)[number] => !!g);
}
// @ts-ignore plain JS module shared with the Worker
import { CLASSES, shipClass } from "../../shop/shipping.mjs";
export default function ProductDetail({ initial }: { initial: ShopItem }) {
  const { items } = useLiveShop();
  const p = items.find((i) => i.id === initial.id) || initial;
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const img = photo(p);
  const max = Math.min(5, p.stock);
  const options = items.filter((x) => x.name.toLowerCase() === p.name.toLowerCase()).sort((a, b) => a.price - b.price);
  const brand = p.name.startsWith("MacBook") ? "Apple" : p.name.split(" ")[0];
  const related = items.filter((x) => x.id !== p.id && x.stock && x.name !== p.name).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 4);
  return (
    <div className="shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><span>{catLabel(p.category)}</span></nav>
      <section className="pdp">
        <div className="pdp-gallery rise">
          {img.src.startsWith("/") ? (
            <Image src={img.src} width={1200} height={900} alt={p.name} priority sizes="(max-width:760px) 100vw, 55vw" className={img.placeholder ? "placeholder" : img.cover ? "cover" : undefined} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.src} alt={p.name} />
          )}
          {!img.placeholder && p.photoNote && <p className="photo-note">{p.photoNote}</p>}
          {img.placeholder && <p className="photo-note">Photo coming soon. Ask us for real photos of this unit.</p>}
        </div>
        <div className="rise">
          {p.condition && <p className="eyebrow">{conditionBadge(p.condition).toUpperCase()}</p>}
          <h1>{p.name}</h1>
          <div className="price">{money(p.price)}</div>
          <p className="price-note">Plus HST.{isTested(p.condition) ? " Tested & used, in prestige condition. Not refurbished or upgraded." : ""} Prices are based on condition.</p>
          {p.blurb && <p className="pdp-blurb">{p.blurb}</p>}
          {options.length > 1 && (
            <div className="options" role="group" aria-label="Choose a configuration">
              <p className="options-title">{options.length} configurations of this model</p>
              {options.map((o) => (
                <Link key={o.id} href={productHref(o)} prefetch={false} className={o.id === p.id ? "opt on" : "opt"} aria-current={o.id === p.id ? "true" : undefined}>
                  <span><b>{o.specs.join(" · ") || o.name}</b><small>{conditionBadge(o.condition)}{o.stock ? "" : " · Sold out"}</small></span>
                  <strong>{money(o.price)}</strong>
                </Link>
              ))}
            </div>
          )}
          {p.specs.length > 0 && <ul className="specs">{p.specs.map((s) => <li key={s}><Icon name="check" size={15} />{s}</li>)}</ul>}
          <div className={p.stock ? "stock" : "stock out"}>{p.stock ? `In stock · ${p.stock} available in Toronto` : "Sold out"}</div>
          {p.stock ? (
            <>
              <div className="qty" role="group" aria-label="Quantity">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="One fewer"><Icon name="minus" size={16} /></button>
                <output aria-live="polite">{qty}</output>
                <button type="button" onClick={() => setQty(Math.min(max, qty + 1))} disabled={qty >= max} aria-label="One more"><Icon name="plus" size={16} /></button>
              </div>
              <button type="button" className={added ? "add big added" : "add big"} onClick={() => { addToCart(cartLineFor(p), qty, p.stock); setAdded(true); }}>
                {added ? <><Icon name="check" size={18} /> Added to cart</> : "Add to cart"}
              </button>
              {added && <Link className="add big ghost" href="/cart">View cart &amp; check out →</Link>}
            </>
          ) : (
            <Link className="add big ghost" href={`/contact?mode=custom&item=${encodeURIComponent(p.name)}`}>Ask us to find one ↗</Link>
          )}
          <div className="pdp-info">
            <div><Icon name="pin" /><b>Pickup</b><span>Free in Toronto by appointment, usually next business day</span></div>
            <div><Icon name="truck" /><b>Shipping</b><span>Canada Post, tracked: {money(CLASSES[shipClass(p.category) as keyof typeof CLASSES].rates.near)} Ontario &amp; Quebec · {money(CLASSES[shipClass(p.category) as keyof typeof CLASSES].rates.far)} other provinces · {money(CLASSES[shipClass(p.category) as keyof typeof CLASSES].rates.north)} territories, plus HST{shipClass(p.category) !== "small" ? ". Signature on delivery" : ""}. Tracking number emailed when it ships.</span></div>
            <div><Icon name="card" /><b>Payment</b><span>Secure Square checkout: card, Apple Pay or Google Pay</span></div>
            <div><Icon name="shield" /><b>Warranty &amp; returns</b><span>Covered by the Toronto Gadgets 15-day warranty: if it has a major defect, contact us within 15 days for a repair, replacement or refund. Damage after purchase (like a broken screen or water damage) isn’t covered. This is our own warranty, not the manufacturer’s. Manufacturer warranty is not included or guaranteed. <Link href="/returns">Details ↗</Link></span></div>
            <div><Icon name="search" /><b>Real photos</b><span>Price is based on condition. <a href={`mailto:sales@torontogadgets.com?subject=${encodeURIComponent(`Photos of ${p.name}`)}`}>Email us</a> for photos of this unit.</span></div>
            {guidesFor(p).length > 0 && <div><Icon name="search" /><b>Buying guide</b><span>{guidesFor(p).map((g, i) => <span key={g.slug}>{i > 0 && " · "}<Link href={`/blog/${g.slug}`}>{g.title}</Link></span>)}</span></div>}
            <div><Icon name="briefcase" /><b>Business?</b><span>Buying 5+? <Link href={`/contact?mode=custom&item=${encodeURIComponent(p.name)}`}>Get a business quote ↗</Link></span></div>
          </div>
          <p className="reseller-note">Sold by Toronto Gadgets, an independent reseller. Not affiliated with or endorsed by {brand}.</p>
        </div>
      </section>
      {related.length > 0 && <><h2 className="related-title">You may also like</h2>
      <section className="product-grid">{related.map((x) => <ProductCard key={x.id} p={x} />)}</section></>}
    </div>
  );
}
