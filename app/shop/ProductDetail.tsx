"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ProductCard, { cartLineFor } from "./ProductCard";
import { addToCart } from "../lib/cart";
import { useLiveShop } from "../lib/useLiveShop";
import { conditionBadge, isTested, money, photo, type ShopItem } from "../lib/shop";
import Icon from "../components/Icon";
export default function ProductDetail({ initial }: { initial: ShopItem }) {
  const { items } = useLiveShop();
  const p = items.find((i) => i.id === initial.id) || initial;
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const img = photo(p);
  const max = Math.min(5, p.stock);
  const related = items.filter((x) => x.id !== p.id && x.stock).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 4);
  return (
    <div className="shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><span>{p.category}</span></nav>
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
            <div><Icon name="truck" /><b>Delivery</b><span>GTA delivery $15, same or next business day · Canada shipping $20</span></div>
            <div><Icon name="card" /><b>Payment</b><span>Secure Square checkout: card, Apple Pay or Google Pay</span></div>
            <div><Icon name="shield" /><b>Warranty &amp; returns</b><span>Thoroughly checked, with a warranty. 15 days to return for a major issue (not damage after purchase, like a broken screen or water damage). Email us to arrange a return. <Link href="/returns">Details ↗</Link></span></div>
            <div><Icon name="search" /><b>Real photos</b><span>Price is based on condition. <a href={`mailto:sales@torontogadgets.com?subject=${encodeURIComponent(`Photos of ${p.name}`)}`}>Email us</a> for photos of this unit.</span></div>
            <div><Icon name="briefcase" /><b>Business?</b><span>Buying 5+? <Link href={`/contact?mode=custom&item=${encodeURIComponent(p.name)}`}>Get a business quote ↗</Link></span></div>
          </div>
        </div>
      </section>
      {related.length > 0 && <><h2 className="related-title">You may also like</h2>
      <section className="product-grid">{related.map((x) => <ProductCard key={x.id} p={x} />)}</section></>}
    </div>
  );
}
