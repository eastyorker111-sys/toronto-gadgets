"use client";
import Image from "next/image";
import Link from "next/link";
// @ts-ignore plain JS module shared with the Worker
import { requestHref } from "../../shop/wanted.mjs";
import { useEffect, useState } from "react";
import ProductCard, { cartLineFor } from "./ProductCard";
import { addToCart } from "../lib/cart";
import { rememberSeen } from "../lib/seen";
import { useLiveShop } from "../lib/useLiveShop";
import { GRADE_TEXT, catLabel, conditionBadge, grade, isTested, money, photo, productHref, type ShopItem } from "../lib/shop";
import Icon from "../components/Icon";
import { buyerGuides } from "../blog/buyer-guides";
import { MODEL_GUIDES } from "../data/model-guides";
// @ts-ignore plain JS module shared with the build scripts
import { familyHeading, familyOf } from "../../shop/families.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { galleryOf } from "../../shop/sku-gallery.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { brandOf, nameWithKind, usedPrefix } from "../../shop/google.mjs";
import UpgradePicker, { type Upgrade } from "./UpgradePicker";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { pickUpgrades } from "../../shop/upgrades.mjs";
// @ts-ignore plain JS module shared with the tests
import { memoryWords } from "../../shop/memory.mjs";
import CompareButton from "../compare/CompareButton";
import CompareTray from "../compare/CompareTray";
import LinuxNote from "../linux-laptops/LinuxNote";
// @ts-ignore plain JS module shared with the tests
import { fitRows, isComputer, readSpecs, sizeLabel } from "../../shop/specs.mjs";
// Most specific guide first; the grades guide is added for any tested item.
const GUIDE_ORDER = ["thinkpad-t14-vs-x13", "used-surface-pro-buying-guide", "used-mobile-workstation-guide", "buy-used-business-laptop-toronto"];
function guidesFor(p: ShopItem) {
  const main = GUIDE_ORDER.map((s) => buyerGuides.find((g) => g.slug === s)!).find((g) => g.shop.match(p));
  const grades = isTested(p.condition) ? buyerGuides.find((g) => g.slug === "tested-and-used-grades-explained") : undefined;
  return [main, grades].filter((g): g is (typeof buyerGuides)[number] => !!g);
}
// @ts-ignore plain JS module shared with the Worker
import { CLASSES, TRANSIT, shipClass } from "../../shop/shipping.mjs";
// @ts-ignore plain JS module shared with the Worker and the Google offer file
import { GIFT, giftWith } from "../../shop/gift.mjs";
const days = (zone: string) => (TRANSIT as Record<string, number[]>)[zone].join("–");
const TESTS = ["Powers on and boots", "Screen and touch", "Keyboard and trackpad", "Battery health", "Ports and charging", "Wi-Fi and Bluetooth", "Speakers and mic", "Cleaned and reset"];
const PHONE_TESTS = ["Powers on and boots", "Screen and touch", "Charging port", "Wi-Fi and Bluetooth", "Speakers and mic", "Cleaned and reset"];
const DESKTOP_TESTS = ["Powers on and boots", "Display output", "Ports and connections", "Wi-Fi and Bluetooth", "Sound", "Cleaned and reset"];
/** The big spec tiles. A fact the listing doesn't give is left out, never guessed. */
function specTiles(p: ShopItem, ups: Upgrade[] = []): { label: string; value: string; note: string }[] {
  const s = { ...readSpecs(p) };
  for (const u of ups) s[u.kind === "ram" ? "ram" : "storage"] = u.size;
  const chip = s.cpuLabel.match(/^(.*?) \((.*)\)$/);
  return [
    s.cpu && { label: "Processor", value: chip ? chip[1] : s.cpu, note: chip ? chip[2] : "" },
    s.ram && { label: "Memory", value: `${s.ram} GB`, note: s.ram >= 64 ? "Room for huge projects" : s.ram >= 32 ? "Quick with lots open" : s.ram >= 16 ? "Plenty for daily work" : "Fine for everyday tasks" },
    s.storage && { label: "Storage", value: `${sizeLabel(s.storage)} SSD`, note: s.storage >= 1024 ? "Lots of room for files" : "Starts up fast" },
    s.graphics && { label: "Graphics", value: s.graphics === "Built into the chip" ? "Built in" : s.graphics, note: s.gpu || s.graphics === "NVIDIA" ? "Its own graphics chip" : "Part of the processor" },
    s.screen && { label: "Screen", value: `${s.screen}″`, note: s.touch ? "Touch screen" : s.screen <= 14.5 ? "Easy to carry" : "Room to work" },
  ].filter((t): t is { label: string; value: string; note: string } => !!t);
}
export default function ProductDetail({ initial, children }: { initial: ShopItem; children?: React.ReactNode }) {
  const { items, live } = useLiveShop();
  const p = items.find((i) => i.id === initial.id) || initial;
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [wanted, setWanted] = useState<string[]>([]);
  const ups: { list: Upgrade[]; price: number } = pickUpgrades(p, wanted);
  const price = p.price + ups.price;
  useEffect(() => rememberSeen(initial.slug), [initial.slug]);
  const gift = live ? giftWith(p, items) : null;
  const [shot, setShot] = useState(0);
  const gallery: string[] = galleryOf(p.sku);
  const img = shot > 0 && gallery[shot] ? { ...photo(p), src: gallery[shot], float: true } : photo(p);
  const max = Math.min(5, p.stock);
  const options = items.filter((x) => x.name.toLowerCase() === p.name.toLowerCase()).sort((a, b) => a.price - b.price);
  const brand: string = p.name.startsWith("MacBook") ? "Apple" : brandOf(p.name);
  const phoneOnly = /\bphone only\b/i.test(p.blurb || "");
  const related = items.filter((x) => x.id !== p.id && x.stock && x.name !== p.name).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 4);
  const g = grade(p.condition);
  const rates = CLASSES[shipClass(p.category) as keyof typeof CLASSES].rates;
  const guides = guidesFor(p);
  const add = () => { addToCart({ ...cartLineFor(p), upgrades: ups.list.map((u) => u.key) }, qty, p.stock); setAdded(true); };
  const computer = isComputer(p);
  const family = familyOf(p);
  const amd = /\bAMD\b|Ryzen/i.test([p.name, ...p.specs].join(" "));
  const model = MODEL_GUIDES.find((m) => m.match.test(p.name) && !(amd && m.name.includes("Intel")));
  const alt = [`${usedPrefix(p)}${nameWithKind(p)}`, ...p.specs.slice(0, 2)].join(", ");
  const tiles = computer ? specTiles(p, ups.list) : [];
  const imgClass = img.float ? "fl" : img.placeholder ? "ph" : img.cover ? "cv" : "bl";
  return (
    <div className="shell tg-pdp-wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span>{family ? <Link href={`/used/${family.slug}`}>{familyHeading(family)}</Link> : <span>{catLabel(p.category)}</span>}</nav>
      <section className="tg-pdp">
        <div className="gal rise">
          <div className={`main ${imgClass}${computer ? " pc" : ""}`}>
            {img.src.startsWith("/") ? (
              <Image src={img.src} width={1200} height={1000} alt={alt} priority sizes="(max-width:860px) 100vw, 55vw" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img.src} alt={alt} />
            )}
            {p.condition && <span className={`tg-chip ${g.tone} big`}>{g.label}</span>}
          </div>
          {gallery.length > 1 && (
            <div className="shots" role="group" aria-label="Photos">
              {gallery.map((src, i) => (
                <button key={src} type="button" className={i === shot ? "on" : ""} aria-pressed={i === shot} aria-label={`Photo ${i + 1} of ${gallery.length}`} onClick={() => setShot(i)}>
                  <Image src={src} width={128} height={96} alt="" sizes="96px" />
                </button>
              ))}
            </div>
          )}
          <p className="pn"><Icon name="check" size={15} />{img.placeholder ? "Photo coming soon." : p.photoNote || (gallery.length > 1 ? "Photos show the model." : "Photo shows the model.")} <a href={`mailto:info@torontogadgets.com?subject=${encodeURIComponent(`Photos of ${p.name}`)}`}>Email us</a> for real photos of this unit.</p>
        </div>
        <div className="info rise">
          <p className="eb">{[brand, catLabel(p.category), p.sku].filter(Boolean).join(" · ")}</p>
          <h1>{usedPrefix(p)}{p.name}{memoryWords(p) && `, ${memoryWords(p)}`}</h1>
          {p.blurb && <p className="blurb">{p.blurb}</p>}
          {computer ? <p className="sp">{p.specs.join(" · ")}</p> : p.specs.length > 0 && <ul className="pills">{p.specs.map((s) => <li key={s}>{s}</li>)}</ul>}
          <div className="price"><b aria-live="polite">{money(price)}</b><span>{ups.price ? `plus tax, with ${ups.list.map((u) => u.label).join(" and ")}` : "plus tax"}</span></div>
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
          {p.stock > 0 && <UpgradePicker p={p} chosen={wanted} onChange={(k) => { setWanted(k); setAdded(false); }} />}
          {p.stock ? (
            <>
              <div className="buy">
                <div className="qty" role="group" aria-label="Quantity">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="One fewer"><Icon name="minus" size={16} /></button>
                  <output aria-live="polite">{qty}</output>
                  <button type="button" onClick={() => setQty(Math.min(max, qty + 1))} disabled={qty >= max} aria-label="One more"><Icon name="plus" size={16} /></button>
                </div>
                <button type="button" className={added ? "tg-btn added" : "tg-btn"} onClick={add}>
                  {added ? <><Icon name="check" size={18} /> Added to cart</> : <>Add to cart · {money(price * qty)}</>}
                </button>
              </div>
              {computer && <CompareButton slug={p.slug} name={p.name} className="tg-btn ghost full" />}
              {added && <Link className="tg-btn ghost full" href="/cart">View cart &amp; check out →</Link>}
              {gift && <p className="gift"><Icon name="bag" size={18} /><span><b>Free {GIFT.label} with this laptop.</b> It goes in your cart by itself.{GIFT.ask && ` ${GIFT.ask}`} One per order, until {new Date(Date.parse(GIFT.ends) - 1).toLocaleDateString("en-CA", { month: "long", day: "numeric", timeZone: "America/Toronto" })} or while we have them.</span></p>}
              <p className="stk"><span className="tg-dot" />In stock in Toronto. Free pickup or tracked shipping. 15-day warranty.</p>
            </>
          ) : (
            <>
              <p className="stk out">Sold out</p>
              <Link className="tg-btn ghost full" href={requestHref(p)}>Find me one like this →</Link>
            </>
          )}
          <p className="biz"><Icon name="briefcase" size={16} />Buying 5+? <Link href={`/contact?mode=custom&item=${encodeURIComponent(p.name)}#business`}>Get a business quote →</Link></p>
        </div>
      </section>
      {tiles.length > 0 && (
        <dl className={`pdp-tiles n${tiles.length}`} aria-label="Specs">
          {tiles.map((s) => <div key={s.label}><dt>{s.label}</dt><dd><b>{s.value}</b>{s.note && <span>{s.note}</span>}</dd></div>)}
        </dl>
      )}
      {computer && (
        <section className="pdp-fit">
          <div><h2>What it’s <em>good for.</em></h2><p>Our guide, from its processor, memory, graphics and size. <Link href="/software">Will it run my software?</Link></p></div>
          <ul>{fitRows(p).map((r: { key: string; label: string; score: number; word: string }) => (
            <li key={r.key}><b>{r.label}</b><span className="bar" aria-hidden="true"><i style={{ width: `${r.score}%` }} /></span><span>{r.word}</span></li>
          ))}</ul>
        </section>
      )}
      <section className="pdp-know">
        {p.condition ? (
          <div className="meter">
            <div className="mt"><span>Condition</span><b className={g.tone}>{g.label}</b></div>
            <div className="bars" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= g.level ? `on ${g.tone}` : ""} />)}</div>
            <p>{phoneOnly && g.word === "Open box" ? "Box opened, unused or barely used. Phone only, no charger or box." : p.category === "Phones" && g.word === "Good" ? "Used, light wear. Small marks on the body, screen clean." : GRADE_TEXT[g.word]}{isTested(p.condition) ? " Fully tested, works 100%. Price is based on condition." : ""}</p>
          </div>
        ) : null}
        <div className="perks">
          <div><Icon name="pin" size={22} /><span><b>Free pickup in Toronto</b>By appointment, usually next business day</span></div>
          <div><Icon name="truck" size={22} /><span><b>Canada Post, tracked</b>{money(rates.near)} ON &amp; QC · {money(rates.far)} other provinces · {rates.north === rates.nunavut ? `${money(rates.north)} territories` : `${money(rates.north)} Yukon & NWT · ${money(rates.nunavut)} Nunavut`}, plus tax{shipClass(p.category) !== "small" ? ". May need a signature" : ""}. Ships from Toronto, usually within 1 business day. Then {days("near")} business days to ON &amp; QC, {days("far")} to other provinces, {days("north")} to the territories.</span></div>
          <div><Icon name="shield" size={22} /><span><b>15-day warranty</b>Repair, replacement or refund for a major defect</span></div>
          <div><Icon name="card" size={22} /><span><b>Secure Square checkout</b>Card, Apple Pay or Google Pay</span></div>
        </div>
      </section>
      <section className="tg-more">
        <div>
          {isTested(p.condition) ? (<>
            <h2>What we tested</h2>
            <p>We do the hard part, so you don’t have to guess. This one was checked by hand, and it comes with a 15-day warranty because we know our products.</p>
            <ul className="checks">{(p.category === "Desktops" ? DESKTOP_TESTS : p.category === "Phones" ? PHONE_TESTS : TESTS).map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>
          </>) : (<>
            <h2>What you get</h2>
            <p>We do the hard part: we find it, check it and tell you exactly what you get. 15-day warranty, because we know our products.</p>
            <ul className="checks">{["Checked by us before it ships", "15-day Toronto Gadgets warranty", "Free pickup or tracked shipping"].map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>
          </>)}
          <h3>Warranty &amp; returns</h3>
          <p>Covered by the Toronto Gadgets 15-day warranty: if it has a major defect, contact us within 15 days for a repair, replacement or refund. Damage after purchase (like a broken screen or water damage) isn’t covered. This is our own warranty, not the manufacturer’s. Manufacturer warranty is not included or guaranteed. <Link href="/returns#warranty">See what’s covered →</Link></p>
        </div>
        {(guides.length > 0 || model) && (
          <div className="guides">
            {model && (
              <Link href={`/models/${model.slug}`} className="guidebox">
                <span className="eb">Specs and upgrades</span>
                <b>{model.name} specs: {model.brand === "Apple" ? "max memory and newest macOS" : "max RAM, SSD and charger"}</b>
                <span className="lnk">See the specs <Icon name="arrow" size={16} /></span>
              </Link>
            )}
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
      {children}
      <LinuxNote p={p} />
      <p className="reseller-note">Sold by Toronto Gadgets, an independent reseller. Not affiliated with or endorsed by {brand || "any brand"}.</p>
      {related.length > 0 && <><h2 className="related-title">You might also like</h2>
      <section className="tg-grid four">{related.map((x) => <ProductCard key={x.id} p={x} />)}</section></>}
      {p.stock > 0 && (
        <div className="tg-sticky">
          <div><b>{money(price)}</b><span><span className="tg-dot" />In stock</span></div>
          {added ? <Link className="tg-btn" href="/cart">View cart →</Link> : <button type="button" className="tg-btn" onClick={add}>Add to cart</button>}
        </div>
      )}
      <CompareTray />
    </div>
  );
}
