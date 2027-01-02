"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clearUpgrades, removeLine, setQuantity, useCart } from "../lib/cart";
import { useLiveShop } from "../lib/useLiveShop";
import { dropRef, freshRef, REF_EVENT, type Ref } from "../lib/ref";
import { FULFILMENT, photo, shopItems, type FulfilmentKey, type ShopItem } from "../lib/shop";
import { cartText, frUpgrade, type CartLang } from "./fr";
import Icon from "../components/Icon";
import FollowUs from "../components/FollowUs";
// @ts-ignore plain JS module shared with the Worker, so the same rules run on both sides
import { validateCustomer, PROVINCES } from "../../shop/customer.mjs";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { shippingFee, ZONES, zoneOf } from "../../shop/shipping.mjs";
// @ts-ignore plain JS module shared with the Worker (the tax Square adds)
import { taxFor, taxCents } from "../../shop/tax.mjs";
// @ts-ignore plain JS module shared with the Worker (what Square takes off)
import { discountCents, normCode, MIN_ORDER } from "../../shop/discount.mjs";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { pickUpgrades } from "../../shop/upgrades.mjs";
import "../shop/upgrades.css";
type Upgrade = { key: string; label: string; price: number };
// @ts-ignore plain JS module shared with the Worker (the free gift it adds to the order)
import { GIFT, giftFor } from "../../shop/gift.mjs";
// @ts-ignore plain JS module shared with the Worker (what a group's store link adds)
import { groupFee } from "../../shop/groups.mjs";
type Code = { code: string; kind: "amount" | "percent"; value: number; label: string };
type Customer = { firstName: string; lastName: string; email: string; phone: string; address: string; unit: string; noUnit: boolean; city: string; province: string; postal: string };
const EMPTY: Customer = { firstName: "", lastName: "", email: "", phone: "", address: "", unit: "", noUnit: false, city: "", province: "ON", postal: "" };
export default function CartView({ lang }: { lang?: CartLang }) {
  const { fr, t, err, money, name, badge, tax: taxName, shop, warranty } = cartText(lang);
  const lines = useCart();
  const { items, live } = useLiveShop();
  const [method, setMethod] = useState<FulfilmentKey>(lang === "fr" ? "ship" : "pickup");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [cust, setCust] = useState<Customer>(lang === "fr" ? { ...EMPTY, province: "QC" } : EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeText, setCodeText] = useState("");
  const [code, setCode] = useState<Code | null>(null);
  const [codeMsg, setCodeMsg] = useState("");
  const [codeBusy, setCodeBusy] = useState(false);
  const [giftGone, setGiftGone] = useState(false);
  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { const v = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value; setCust((c) => ({ ...c, [k]: v })); setFieldErrors((f) => { const n = { ...f }; delete n[k]; if (k === "noUnit") delete n.unit; return n; }); };
  const [ref, setRef] = useState<Ref | null>(null);
  useEffect(() => {
    setReady(true);
    const load = () => { freshRef().then(setRef); };
    load();
    addEventListener(REF_EVENT, load);
    return () => removeEventListener(REF_EVENT, load);
  }, []);
  // Keep the cart in step with live Square prices and stock.
  const rows = lines.map((l) => { const it = items.find((i) => i.variationId === l.variationId); const known = it ?? shopItems.find((s) => s.variationId === l.variationId); const ups: { list: Upgrade[]; price: number; missing: boolean } = pickUpgrades(known, l.upgrades); return { ...l, ups, category: known?.category ?? "", price: (it?.price ?? l.price) + ups.price, stock: it ? it.stock : live ? 0 : l.quantity }; });
  const sub = rows.reduce((s, r) => s + r.price * r.quantity, 0);
  const fullFee: number = method === "ship" ? shippingFee(rows, cust.province) : 0;
  const fee: number = groupFee(ref?.benefit, fullFee, cust.province);
  const zoneLabel: string = ZONES[zoneOf(cust.province) as keyof typeof ZONES].label;
  const off: number = discountCents(code, sub);
  const taxRate: { name: string; rate: number; label: string } = taxFor(method, cust.province);
  const tax: number = taxCents(sub + fee - off, taxRate.rate);
  const blocked = rows.some((r) => r.stock < r.quantity || r.ups.missing);
  const gift: ShopItem | null = live && !giftGone ? giftFor(rows, items) : null;
  async function applyCode() {
    const c = normCode(codeText);
    if (!c) { setCodeMsg("Enter a code."); return; }
    setCodeBusy(true); setCodeMsg("");
    try {
      const r = await fetch(`/api/shop/code?code=${encodeURIComponent(c)}`, { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.code) { setCode(d); setCodeText(""); } else setCodeMsg(d.error || "That code isn’t valid.");
    } catch { setCodeMsg("Couldn’t check the code. Check your connection and try again."); }
    setCodeBusy(false);
  }
  async function checkout() {
    const errors: Record<string, string> = validateCustomer(cust, method).errors;
    setFieldErrors(errors);
    if (Object.keys(errors).length) { setError("Please fill in the highlighted details."); document.getElementById(`c-${Object.keys(errors)[0]}`)?.focus(); return; }
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/shop/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ method, customer: cust, lines: rows.map((r) => ({ variationId: r.variationId, quantity: r.quantity, upgrades: r.ups.list.map((u) => u.key) })), code: code?.code || "", ref: ref?.code || "", benefit: ref?.benefit || "", gift: !!gift }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.url) { try { if (fr) sessionStorage.setItem("tg-lang", "fr"); else sessionStorage.removeItem("tg-lang"); } catch {} location.href = d.url; return; }
      if (d.giftGone) setGiftGone(true);
      if (d.fields) setFieldErrors(d.fields);
      if (d.benefit) setRef((old) => old && { ...old, benefit: d.benefit });
      if (d.codeError) { setCode(null); setCodeOpen(true); setCodeMsg(d.error); }
      setError(r.status === 503 && !live ? "Online checkout is being switched on. Message us on WhatsApp or call +1 (437) 237-6895 to buy now." : d.error || "Checkout didn’t start. Please try again.");
    } catch { setError("Checkout didn’t start. Check your connection and try again."); }
    setBusy(false);
  }
  const field = (k: keyof Customer, label: string, auto: string, type = "text", wide = false) => (
    <div className={wide ? "f wide" : "f"}>
      <label htmlFor={`c-${k}`}>{t(label)}</label>
      <input id={`c-${k}`} type={type} value={cust[k] as string} onChange={set(k)} autoComplete={auto} required aria-invalid={!!fieldErrors[k]} />
      {fieldErrors[k] && <span className="ferr">{err(fieldErrors[k])}</span>}
    </div>
  );
  if (!ready) return <div className="shell cart-empty" />;
  if (!rows.length) return (
    <div className="shell cart-empty rise"><Icon name="bag" size={40} /><h1>{t("Your cart is empty")}</h1><p>{t("Browse tested laptops, workstations and tablets in stock in Toronto.")}</p><Link className="button" href={shop}>{t("Shop our inventory →")}</Link></div>
  );
  const steps = (
    <ol className="tg-steps" aria-label={t("Checkout steps")}>
      <li className="on"><i>1</i>{t("Cart")}</li><li className="ln" aria-hidden="true" /><li className="on"><i>2</i>{t("Your details")}</li><li className="ln" aria-hidden="true" /><li><i>3</i>{t("Pay with Square")}</li>
    </ol>
  );
  const payBtn = <button type="button" className="tg-btn paybtn" disabled={busy || blocked} onClick={checkout}>{t(busy ? "Opening secure checkout…" : "Checkout securely with Square →")}</button>;
  return (
    <div className="shell tg-cartp">
      {steps}
      <div className="cg">
      <div>
        <h1>{t("Your cart")}</h1>
        {rows.map((r) => {
          const live = items.find((i) => i.variationId === r.variationId);
          const src = live ? photo(live).src : r.image;
          const fl = !!live?.float;
          return (
          <div className="cart-line" key={r.variationId}>
            <Link href={`/shop/${r.slug}`} className={fl ? "th fl" : "th bl"}>{src.startsWith("/") ? <Image src={src} width={240} height={200} alt="" sizes="130px" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt="" />}</Link>
            <div>
              <h2 className="nm"><Link href={`/shop/${r.slug}`}>{name(r.name)}</Link></h2>
              <p>{badge(r.condition)}</p>
              {r.ups.list.length > 0 && <p className="upg-line"><span>{fr ? "Avec " : "With "}{r.ups.list.map((u) => `${fr ? frUpgrade(u.label) : u.label} (+${money(u.price)})`).join(fr ? " et " : " and ")}</span><button type="button" className="linkish" onClick={() => clearUpgrades(r.variationId)}>{t("Remove upgrade")}</button></p>}
              {r.ups.missing && <p className="warn">{t("The upgrade you picked isn’t offered any more.")} <button type="button" className="linkish" onClick={() => clearUpgrades(r.variationId)}>{t("Continue without it")}</button></p>}
              <div className="cart-qty">
                <div className="qty small" role="group" aria-label={fr ? `Quantité de ${name(r.name)}` : `Quantity of ${r.name}`}>
                  <button type="button" onClick={() => setQuantity(r.variationId, r.quantity - 1)} aria-label={t("One fewer")}><Icon name="minus" size={14} /></button>
                  <output>{r.quantity}</output>
                  <button type="button" onClick={() => setQuantity(r.variationId, Math.min(5, r.quantity + 1))} disabled={r.quantity >= Math.min(5, r.stock)} aria-label={t("One more")}><Icon name="plus" size={14} /></button>
                </div>
                <button type="button" className="linkish" onClick={() => removeLine(r.variationId)}><Icon name="trash" size={14} /> {t("Remove")}</button>
              </div>
              {r.stock < r.quantity && <p className="warn">{r.stock ? (fr ? `Il en reste ${r.stock}. Veuillez réduire la quantité.` : `Only ${r.stock} left. Please lower the quantity.`) : t("This item just sold out. Please remove it.")}</p>}
            </div>
            <strong>{money(r.price * r.quantity)}</strong>
          </div>
        );})}
        {gift && (
          <div className="cart-line gift">
            <span className={gift.float ? "th fl" : "th bl"}>{photo(gift).src.startsWith("/") ? <Image src={photo(gift).src} width={240} height={200} alt="" sizes="130px" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={photo(gift).src} alt="" />}</span>
            <div><h2 className="nm">{name(gift.name)}</h2><p>{t("Our free gift with your laptop. We’ve added it for you.")}{GIFT.ask && <> {t(GIFT.ask)}</>}</p></div>
            <strong><s>{money(gift.price)}</s> {t("Free")}</strong>
          </div>
        )}
        <p className="continue"><Link href={shop}>{t("← Continue shopping")}</Link></p>
        <h2 className="h3">{t("How do you want it?")}</h2>
        <div role="radiogroup" aria-label={t("Pickup or delivery")} className="ship">
          {FULFILMENT.map((f) => (
            <label key={f.key} className={method === f.key ? "choice on" : "choice"}>
              <input type="radio" name="method" value={f.key} checked={method === f.key} onChange={() => setMethod(f.key)} />
              <Icon name={f.key === "pickup" ? "pin" : "truck"} size={24} />
              <div><strong>{t(f.label)}</strong><span>{t(f.note)}</span></div>
              <em>{f.key === "pickup" ? t("Free") : method === "ship" ? money(fee) : t("from $20")}</em>
            </label>
          ))}
        </div>
        <h2 className="h3" id="details">{t("Your details")}</h2>
        <p className="paynote left">{t(`All fields are required. We email your receipt and order number, and use your phone to arrange ${method === "pickup" ? "pickup" : "delivery"}.`)}</p>
        <div className="details">
          {field("firstName", "First name", "given-name")}
          {field("lastName", "Last name", "family-name")}
          {field("email", "Email", "email", "email", true)}
          {!fr && <div className="f wide"><FollowUs /></div>}
          {field("phone", "Phone", "tel", "tel", true)}
          {method !== "pickup" && (<>
            {field("address", "Street address", "address-line1", "text", true)}
            <div className="f wide">
              <label htmlFor="c-unit">{t("Apartment / suite / unit")}</label>
              <input id="c-unit" value={cust.unit} onChange={set("unit")} autoComplete="address-line2" disabled={cust.noUnit} placeholder={t(cust.noUnit ? "No unit" : "e.g. 1204")} aria-invalid={!!fieldErrors.unit} />
              <label className="nounit"><input type="checkbox" checked={cust.noUnit} onChange={set("noUnit")} /> {t("No unit (house)")}</label>
              {fieldErrors.unit && <span className="ferr">{err(fieldErrors.unit)}</span>}
            </div>
            {field("city", "City", "address-level2")}
            <div className="f">
              <label htmlFor="c-province">{t("Province")}</label>
              <select id="c-province" value={cust.province} onChange={set("province")} autoComplete="address-level1" aria-invalid={!!fieldErrors.province}>
                {PROVINCES.map((p: string) => <option key={p} value={p}>{p}</option>)}
              </select>
              {fieldErrors.province && <span className="ferr">{err(fieldErrors.province)}</span>}
            </div>
            {field("postal", "Postal code", "postal-code")}
          </>)}
        </div>
      </div>
      <aside className="summary">
        <h2>{t("Order summary")}</h2>
        <div className="row first"><span>{fr ? "Sous-total" : "Subtotal"} ({rows.reduce((n, r) => n + r.quantity, 0)} {fr ? "art." : rows.reduce((n, r) => n + r.quantity, 0) === 1 ? "item" : "items"})</span><span>{money(sub)}</span></div>
        <div className="row"><span>{method === "ship" ? `${t("Canada Post, tracked")} (${cust.province}, ${t(zoneLabel)})` : t("Pickup in Toronto")}</span><span>{fee ? money(fee) : t("Free")}</span></div>
        {gift && <div className="row"><span>{t("Free gift:")} {name(gift.name)}</span><span>{t("Free")}</span></div>}
        {code && (off ? (
          <div className="row code-on"><span>Code <b>{code.code}</b> ({code.label}) <button type="button" className="linkish" onClick={() => setCode(null)}>{t("Remove")}</button></span><span>−{money(off)}</span></div>
        ) : (
          <p className="code-note">Code <b>{code.code}</b> {fr ? `sert pour les commandes de ${money(MIN_ORDER)} ou plus.` : `works on orders of ${money(MIN_ORDER)} or more.`} <button type="button" className="linkish" onClick={() => setCode(null)}>{t("Remove")}</button></p>
        ))}
        <div className="row"><span>{taxName(taxRate.label)}</span><span>{money(tax)}</span></div>
        <div className="row total"><span>{t("Total")}</span><span>{money(sub + fee - off + tax)}</span></div>
        {!code && (codeOpen ? (
          <div className="code-box">
            <label htmlFor="c-code">{t("Discount code")}</label>
            <div><input id="c-code" value={codeText} onChange={(e) => { setCodeText(e.target.value); setCodeMsg(""); }} onKeyDown={(e) => { if (e.key === "Enter") applyCode(); }} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder={t("e.g. SAM25")} aria-invalid={!!codeMsg} /><button type="button" className="tg-btn ghost" onClick={applyCode} disabled={codeBusy}>{t(codeBusy ? "Checking…" : "Apply")}</button></div>
            {codeMsg && <span className="ferr" role="alert">{err(codeMsg)}</span>}
          </div>
        ) : (
          <button type="button" className="linkish code-open" onClick={() => setCodeOpen(true)}>{t("Have a discount code?")}</button>
        ))}
        {ref?.kind === "group" && <p className="code-note">{t("You’re shopping through this group’s link:")} <b>{ref.name}</b>. {fee < fullFee && <>{t("Delivery is free for you.")} </>}{t("We note the group on your order. If they ask, we tell them totals only, never who bought what.")} <button type="button" className="linkish" onClick={() => { dropRef(); setRef(null); }}>{t("Leave it off")}</button></p>}
        {ref?.kind === "partner" && <p className="code-note">{t("You came through a partner’s link. We note that on your order, and your price stays the same.")} <button type="button" className="linkish" onClick={() => { dropRef(); setRef(null); }}>{t("Leave it off")}</button></p>}
        {payBtn}
        {error && <p className="warn" role="alert">{err(error)}</p>}
        <p className="paynote">{t("Card, Apple Pay or Google Pay on Square’s secure page. We never see your card details.")}</p>
        <p className="cardhelp"><strong>{t("Card not going through?")}</strong> <a href="tel:+14372376895">{t("Call us")}</a> {t("or")} <a href="https://wa.me/14372376895" target="_blank" rel="noopener noreferrer">{t("message us on WhatsApp")}</a>. {t("You can pay by e-Transfer instead.")}</p>
        <ul className="mini">
          <li><Icon name="shield" size={16} /><span>{t("15-day Toronto Gadgets warranty (our own, not the manufacturer’s).")} <Link href={warranty}>{t("See what’s covered")}</Link></span></li>
          <li><Icon name="bench" size={16} /><span>{t("Every device tested by hand")}</span></li>
          <li><Icon name="chat" size={16} /><span>{t("Questions? WhatsApp or info@torontogadgets.com")}</span></li>
          {!fr && <li><Icon name="briefcase" size={16} /><span>Buying for a business? <Link href="/contact#business">Get a quote instead</Link></span></li>}
        </ul>
      </aside>
      </div>
      <div className="tg-sticky cart-sticky">
        <div><b>{money(sub + fee - off + tax)}</b><span>incl. {taxName(taxRate.name)}</span></div>
        <a className="tg-btn" href="#details">{t("Checkout")}</a>
      </div>
    </div>
  );
}
