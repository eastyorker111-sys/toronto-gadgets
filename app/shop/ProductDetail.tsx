"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ProductCard, { cartLineFor } from "./ProductCard";
import { addToCart } from "../lib/cart";
import { useLiveShop } from "../lib/useLiveShop";
import { GRADE_TEXT, catLabel, conditionBadge, grade, isTested, money, photo, productHref, type ShopItem } from "../lib/shop";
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
const TESTS = ["Powers on and boots", "Screen and touch", "Keyboard and trackpad", "Battery health", "Ports and charging", "Wi-Fi and Bluetooth", "Speakers and mic", "Cleaned and reset"];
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
  const g = grade(p.condition);
  const gWord = /\((\w+)\)\s*$/.exec(p.condition || "")?.[1] || "";
  const level = gWord === "Excellent" ? 3 : gWord === "Good" ? 2 : 1;
  const rates = CLASSES[shipClass(p.category) as keyof typeof CLASSES].rates;
  const guides = guidesFor(p);
  const add = () => { addToCart(cartLineFor(p), qty, p.stock); setAdded(true); };
  const imgClass = img.float ? "fl" : img.placeholder ? "ph" : img.cover ? "cv" : "bl";
  return (
    <div className="shell tg-pdp-wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><span>{catLabel(p.category)}</span></nav>
      <section className="tg-pdp">
        <div className="gal rise">
          <div className={`main ${imgClass}`}>
            {img.src.startsWith("/") ? (
              <Image src={img.src} width={1200} height={1000} alt={p.name} priority sizes="(max-width:860px) 100vw, 55vw" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img.src} alt={p.name} />
            )}
            {p.condition && <span className={`tg-chip ${g.tone} big`}>{g.label}</span>}
          </div>
          <p className="pn"><Icon name="check" size={15} />{img.placeholder ? "Photo coming soon." : p.photoNote || "Photo shows the model."} <a href={`mailto:sales@torontogadgets.com?subject=${encodeURIComponent(`Photos of ${p.name}`)}`}>Email us</a> for real photos of this unit.</p>
        </div>
        <div className="info rise">
          <p className="eb">{[brand, catLabel(p.category), p.sku].filter(Boolean).join(" · ")}</p>
          <h1>{p.name}</h1>
          {p.specs.length > 0 && <ul className="pills">{p.specs.map((s) => <li key={s}>{s}</li>)}</ul>}
          <div className="price"><b>{money(p.price)}</b><span>plus HST</span></div>
          {p.blurb && <p className="blurb">{p.blurb}</p>}
          {isTested(p.condition) ? (
            <div className="meter">
              <div className="mt"><span>Condition</span><b className={g.tone}>{gWord}</b></div>
              <div className="bars" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= level ? `on ${g.tone}` : ""} />)}</div>
              <p>{GRADE_TEXT[gWord]} Tested &amp; used, not refurbished or upgraded. Price is based on condition.</p>
            </div>
          ) : p.condition ? (
            <div className="meter"><div className="mt"><span>Condition</span><b>{p.condition}</b></div><p>{p.condition === "New" ? "Brand new." : "Box has been opened. Item checked by us."}</p></div>
          ) : null}
          {options.length > 1 && (
            <div className="cfg" role="group" aria-label="Choose a configuration">
              <p className="lbl">{options.length} configurations</p>
              {options.map((o) => (
                <Link key={o.id} href={productHref(o)} prefetch={false} className={o.id === p.id ? "opt on" : "opt"} aria-current={o.id === p.id ? "true" : undefined}>
                  <b>{o.specs.join(" · ") || o.name}</b><small>{conditionBadge(o.condition)}{o.stock ? "" : " · Sold out"}</small><em>{money(o.price)}</em>
                </Link>
              ))}
            </div>
          )}
          {p.stock ? (
            <>
              <div className="buy">
                <div className="qty" role="group" aria-label="Quantity">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="One fewer"><Icon name="minus" size={16} /></button>
                  <output aria-live="polite">{qty}</output>
                  <button type="button" onClick={() => setQty(Math.min(max, qty + 1))} disabled={qty >= max} aria-label="One more"><Icon name="plus" size={16} /></button>
                </div>
                <button type="button" className={added ? "tg-btn added" : "tg-btn"} onClick={add}>
                  {added ? <><Icon name="check" size={18} /> Added to cart</> : <>Add to cart · {money(p.price * qty)}</>}
                </button>
              </div>
              {added && <Link className="tg-btn ghost full" href="/cart">View cart &amp; check out →</Link>}
              <p className="stk"><span className="tg-dot" />{p.stock} in stock, ready in Toronto</p>
            </>
          ) : (
            <>
              <p className="stk out">Sold out</p>
              <Link className="tg-btn ghost full" href={`/contact?mode=custom&item=${encodeURIComponent(p.name)}`}>Ask us to find one →</Link>
            </>
          )}
          <div className="perks">
            <div><Icon name="pin" size={22} /><span><b>Free pickup in Toronto</b>By appointment, usually next business day</span></div>
            <div><Icon name="truck" size={22} /><span><b>Canada Post, tracked</b>{money(rates.near)} ON &amp; QC · {money(rates.far)} other provinces · {money(rates.north)} territories, plus HST{shipClass(p.category) !== "small" ? ". Signature on delivery" : ""}</span></div>
            <div><Icon name="shield" size={22} /><span><b>15-day warranty</b>Repair, replacement or refund for a major defect</span></div>
            <div><Icon name="card" size={22} /><span><b>Secure Square checkout</b>Card, Apple Pay or Google Pay</span></div>
          </div>
          <p className="biz"><Icon name="briefcase" size={16} />Buying 5+? <Link href={`/contact?mode=custom&item=${encodeURIComponent(p.name)}`}>Get a business quote →</Link></p>
        </div>
      </section>
      <section className="tg-more">
        <div>
          {isTested(p.condition) ? (<>
            <h2>What we tested</h2>
            <ul className="checks">{TESTS.map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>
          </>) : (<>
            <h2>What you get</h2>
            <ul className="checks">{["Checked by us before it ships", "15-day Toronto Gadgets warranty", "Free pickup or tracked shipping"].map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>
          </>)}
          <h3>Warranty &amp; returns</h3>
          <p>Covered by the Toronto Gadgets 15-day warranty: if it has a major defect, contact us within 15 days for a repair, replacement or refund. Damage after purchase (like a broken screen or water damage) isn’t covered. This is our own warranty, not the manufacturer’s. Manufacturer warranty is not included or guaranteed. <Link href="/returns">Details →</Link></p>
        </div>
        {guides.length > 0 && (
          <div className="guides">
            {guides.map((gd) => (
              <Link key={gd.slug} href={`/blog/${gd.slug}`} className="guidebox">
                <span className="eb">Buying guide</span>
                <b>{gd.title}</b>
                <span className="lnk">Read the guide <Icon name="arrow" size={16} /></span>
              </Link>
            ))}
          </div>
        )}
      </section>
      <p className="reseller-note">Sold by Toronto Gadgets, an independent reseller. Not affiliated with or endorsed by {brand}.</p>
      {related.length > 0 && <><h2 className="related-title">You might also like</h2>
      <section className="tg-grid four">{related.map((x) => <ProductCard key={x.id} p={x} />)}</section></>}
      {p.stock > 0 && (
        <div className="tg-sticky">
          <div><b>{money(p.price)}</b><span><span className="tg-dot" />In stock</span></div>
          {added ? <Link className="tg-btn" href="/cart">View cart →</Link> : <button type="button" className="tg-btn" onClick={add}>Add to cart</button>}
        </div>
      )}
    </div>
  );
}
