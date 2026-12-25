"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { removeLine, setQuantity, useCart } from "../lib/cart";
import { useLiveShop } from "../lib/useLiveShop";
import { FULFILMENT, conditionBadge, money, photo, shopItems, type FulfilmentKey } from "../lib/shop";
import Icon from "../components/Icon";
import FollowUs from "../components/FollowUs";
import CodeCheck, { codeCall } from "./CodeCheck";
// @ts-ignore plain JS module shared with the Worker, so the same rules run on both sides
import { validateCustomer, PROVINCES } from "../../shop/customer.mjs";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { shippingFee, ZONES, zoneOf } from "../../shop/shipping.mjs";
// @ts-ignore plain JS module shared with the Worker (the tax Square adds)
import { taxFor, taxCents } from "../../shop/tax.mjs";
// @ts-ignore plain JS module shared with the Worker (what Square takes off)
import { discountCents, normCode, MIN_ORDER } from "../../shop/discount.mjs";
type Code = { code: string; kind: "amount" | "percent"; value: number; label: string };
type Customer = { firstName: string; lastName: string; email: string; phone: string; address: string; unit: string; noUnit: boolean; city: string; province: string; postal: string };
const EMPTY: Customer = { firstName: "", lastName: "", email: "", phone: "", address: "", unit: "", noUnit: false, city: "", province: "ON", postal: "" };
export default function CartView() {
  const lines = useCart();
  const { items, live } = useLiveShop();
  const [method, setMethod] = useState<FulfilmentKey>("pickup");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [cust, setCust] = useState<Customer>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeText, setCodeText] = useState("");
  const [code, setCode] = useState<Code | null>(null);
  const [codeMsg, setCodeMsg] = useState("");
  const [codeBusy, setCodeBusy] = useState(false);
  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { const v = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value; setCust((c) => ({ ...c, [k]: v })); setFieldErrors((f) => { const n = { ...f }; delete n[k]; if (k === "noUnit") delete n.unit; return n; }); };
  // Before payment we email a code. Paying never depends on that email arriving.
  const [codeId, setCodeId] = useState("");
  const passed = useRef({ email: "", id: "" });
  useEffect(() => setReady(true), []);
  // Keep the cart in step with live Square prices and stock.
  const rows = lines.map((l) => { const it = items.find((i) => i.variationId === l.variationId); return { ...l, category: it?.category ?? shopItems.find((s) => s.variationId === l.variationId)?.category ?? "", price: it?.price ?? l.price, stock: it ? it.stock : live ? 0 : l.quantity }; });
  const sub = rows.reduce((s, r) => s + r.price * r.quantity, 0);
  const fee: number = method === "ship" ? shippingFee(rows, cust.province) : 0;
  const zoneLabel: string = ZONES[zoneOf(cust.province) as keyof typeof ZONES].label;
  const off: number = discountCents(code, sub);
  const taxRate: { name: string; rate: number; label: string } = taxFor(method, cust.province);
  const tax: number = taxCents(sub + fee - off, taxRate.rate);
  const blocked = rows.some((r) => r.stock < r.quantity);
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
    const email = cust.email.trim().toLowerCase();
    if (passed.current.email !== email) {
      const sent = await codeCall("", { email, phone: cust.phone });
      if (sent.ok) { setCodeId(sent.data.id); setBusy(false); return; }
      // No code could be sent (switched off, daily limit, email trouble): carry on to payment.
    }
    await pay();
  }
  async function pay() {
    setCodeId(""); setBusy(true); setError("");
    try {
      const r = await fetch("/api/shop/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ method, customer: cust, lines: rows.map((r) => ({ variationId: r.variationId, quantity: r.quantity })), code: code?.code || "", emailCheck: passed.current.id }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.url) { location.href = d.url; return; }
      if (d.fields) setFieldErrors(d.fields);
      if (d.codeError) { setCode(null); setCodeOpen(true); setCodeMsg(d.error); }
      setError(r.status === 503 && !live ? "Online checkout is being switched on. Message us on WhatsApp or call +1 (437) 237-6895 to buy now." : d.error || "Checkout didn’t start. Please try again.");
    } catch { setError("Checkout didn’t start. Check your connection and try again."); }
    setBusy(false);
  }
  const field = (k: keyof Customer, label: string, auto: string, type = "text", wide = false) => (
    <div className={wide ? "f wide" : "f"}>
      <label htmlFor={`c-${k}`}>{label}</label>
      <input id={`c-${k}`} type={type} value={cust[k] as string} onChange={set(k)} autoComplete={auto} required aria-invalid={!!fieldErrors[k]} />
      {fieldErrors[k] && <span className="ferr">{fieldErrors[k]}</span>}
    </div>
  );
  if (!ready) return <div className="shell cart-empty" />;
  if (!rows.length) return (
    <div className="shell cart-empty rise"><Icon name="bag" size={40} /><h1>Your cart is empty</h1><p>Browse tested laptops, workstations and tablets in stock in Toronto.</p><Link className="button" href="/shop">Shop our inventory →</Link></div>
  );
  const steps = (
    <ol className="tg-steps" aria-label="Checkout steps">
      <li className="on"><i>1</i>Cart</li><li className="ln" aria-hidden="true" /><li className="on"><i>2</i>Your details</li><li className="ln" aria-hidden="true" /><li><i>3</i>Pay with Square</li>
    </ol>
  );
  const payBtn = <button type="button" className="tg-btn paybtn" disabled={busy || blocked} onClick={checkout}>{busy ? "Opening secure checkout…" : "Checkout securely with Square →"}</button>;
  return (
    <div className="shell tg-cartp">
      {steps}
      <div className="cg">
      <div>
        <h1>Your cart</h1>
        {rows.map((r) => {
          const live = items.find((i) => i.variationId === r.variationId);
          const src = live ? photo(live).src : r.image;
          const fl = !!live?.float;
          return (
          <div className="cart-line" key={r.variationId}>
            <Link href={`/shop/${r.slug}`} className={fl ? "th fl" : "th bl"}>{src.startsWith("/") ? <Image src={src} width={240} height={200} alt="" sizes="130px" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt="" />}</Link>
            <div>
              <h2 className="nm"><Link href={`/shop/${r.slug}`}>{r.name}</Link></h2>
              <p>{conditionBadge(r.condition)}</p>
              <div className="cart-qty">
                <div className="qty small" role="group" aria-label={`Quantity of ${r.name}`}>
                  <button type="button" onClick={() => setQuantity(r.variationId, r.quantity - 1)} aria-label="One fewer"><Icon name="minus" size={14} /></button>
                  <output>{r.quantity}</output>
                  <button type="button" onClick={() => setQuantity(r.variationId, Math.min(5, r.quantity + 1))} disabled={r.quantity >= Math.min(5, r.stock)} aria-label="One more"><Icon name="plus" size={14} /></button>
                </div>
                <button type="button" className="linkish" onClick={() => removeLine(r.variationId)}><Icon name="trash" size={14} /> Remove</button>
              </div>
              {r.stock < r.quantity && <p className="warn">{r.stock ? `Only ${r.stock} left. Please lower the quantity.` : "This item just sold out. Please remove it."}</p>}
            </div>
            <strong>{money(r.price * r.quantity)}</strong>
          </div>
        );})}
        <p className="continue"><Link href="/shop">← Continue shopping</Link></p>
        <h2 className="h3">How do you want it?</h2>
        <div role="radiogroup" aria-label="Pickup or delivery" className="ship">
          {FULFILMENT.map((f) => (
            <label key={f.key} className={method === f.key ? "choice on" : "choice"}>
              <input type="radio" name="method" value={f.key} checked={method === f.key} onChange={() => setMethod(f.key)} />
              <Icon name={f.key === "pickup" ? "pin" : "truck"} size={24} />
              <div><strong>{f.label}</strong><span>{f.note}</span></div>
              <em>{f.key === "pickup" ? "Free" : method === "ship" ? money(fee) : "from $20"}</em>
            </label>
          ))}
        </div>
        <h2 className="h3" id="details">Your details</h2>
        <p className="paynote left">All fields are required. We email your receipt and order number, and use your phone to arrange {method === "pickup" ? "pickup" : "delivery"}.</p>
        <div className="details">
          {field("firstName", "First name", "given-name")}
          {field("lastName", "Last name", "family-name")}
          {field("email", "Email", "email", "email", true)}
          <div className="f wide"><FollowUs /></div>
          {field("phone", "Phone", "tel", "tel", true)}
          {method !== "pickup" && (<>
            {field("address", "Street address", "address-line1", "text", true)}
            <div className="f wide">
              <label htmlFor="c-unit">Apartment / suite / unit</label>
              <input id="c-unit" value={cust.unit} onChange={set("unit")} autoComplete="address-line2" disabled={cust.noUnit} placeholder={cust.noUnit ? "No unit" : "e.g. 1204"} aria-invalid={!!fieldErrors.unit} />
              <label className="nounit"><input type="checkbox" checked={cust.noUnit} onChange={set("noUnit")} /> No unit (house)</label>
              {fieldErrors.unit && <span className="ferr">{fieldErrors.unit}</span>}
            </div>
            {field("city", "City", "address-level2")}
            <div className="f">
              <label htmlFor="c-province">Province</label>
              <select id="c-province" value={cust.province} onChange={set("province")} autoComplete="address-level1" aria-invalid={!!fieldErrors.province}>
                {PROVINCES.map((p: string) => <option key={p} value={p}>{p}</option>)}
              </select>
              {fieldErrors.province && <span className="ferr">{fieldErrors.province}</span>}
            </div>
            {field("postal", "Postal code", "postal-code")}
          </>)}
        </div>
      </div>
      <aside className="summary">
        <h2>Order summary</h2>
        <div className="row first"><span>Subtotal ({rows.reduce((n, r) => n + r.quantity, 0)} {rows.reduce((n, r) => n + r.quantity, 0) === 1 ? "item" : "items"})</span><span>{money(sub)}</span></div>
        <div className="row"><span>{method === "ship" ? `Canada Post, tracked (${cust.province}, ${zoneLabel})` : "Pickup in Toronto"}</span><span>{fee ? money(fee) : "Free"}</span></div>
        {code && (off ? (
          <div className="row code-on"><span>Code <b>{code.code}</b> ({code.label}) <button type="button" className="linkish" onClick={() => setCode(null)}>Remove</button></span><span>−{money(off)}</span></div>
        ) : (
          <p className="code-note">Code <b>{code.code}</b> works on orders of {money(MIN_ORDER)} or more. <button type="button" className="linkish" onClick={() => setCode(null)}>Remove</button></p>
        ))}
        <div className="row"><span>{taxRate.label}</span><span>{money(tax)}</span></div>
        <div className="row total"><span>Total</span><span>{money(sub + fee - off + tax)}</span></div>
        {!code && (codeOpen ? (
          <div className="code-box">
            <label htmlFor="c-code">Discount code</label>
            <div><input id="c-code" value={codeText} onChange={(e) => { setCodeText(e.target.value); setCodeMsg(""); }} onKeyDown={(e) => { if (e.key === "Enter") applyCode(); }} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="e.g. SAM25" aria-invalid={!!codeMsg} /><button type="button" className="tg-btn ghost" onClick={applyCode} disabled={codeBusy}>{codeBusy ? "Checking…" : "Apply"}</button></div>
            {codeMsg && <span className="ferr" role="alert">{codeMsg}</span>}
          </div>
        ) : (
          <button type="button" className="linkish code-open" onClick={() => setCodeOpen(true)}>Have a discount code?</button>
        ))}
        {payBtn}
        {error && <p className="warn" role="alert">{error}</p>}
        <p className="paynote">Card, Apple Pay or Google Pay on Square’s secure page. We never see your card details.</p>
        <ul className="mini">
          <li><Icon name="shield" size={16} /><span>15-day Toronto Gadgets warranty (our own, not the manufacturer’s). <Link href="/returns#warranty">See what’s covered</Link></span></li>
          <li><Icon name="bench" size={16} /><span>Every device tested by hand</span></li>
          <li><Icon name="chat" size={16} /><span>Questions? WhatsApp or info@torontogadgets.com</span></li>
          <li><Icon name="briefcase" size={16} /><span>Buying for a business? <Link href="/contact#business">Get a quote instead</Link></span></li>
        </ul>
      </aside>
      </div>
      {codeId && (
        <CodeCheck email={cust.email.trim()} phone={cust.phone} firstId={codeId}
          done={(id) => { passed.current = { email: cust.email.trim().toLowerCase(), id }; pay(); }}
          skip={() => { passed.current = { email: cust.email.trim().toLowerCase(), id: "" }; pay(); }}
          close={(toEmail) => { setCodeId(""); if (toEmail) setTimeout(() => document.getElementById("c-email")?.focus(), 0); }} />
      )}
      <div className="tg-sticky cart-sticky">
        <div><b>{money(sub + fee - off + tax)}</b><span>incl. {taxRate.name}</span></div>
        <a className="tg-btn" href="#details">Checkout</a>
      </div>
    </div>
  );
}
