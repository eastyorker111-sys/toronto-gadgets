"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { removeLine, setQuantity, useCart } from "../lib/cart";
import { useLiveShop } from "../lib/useLiveShop";
import { FULFILMENT, HST, conditionBadge, money, type FulfilmentKey } from "../lib/shop";
import Icon from "../components/Icon";
export default function CartView() {
  const lines = useCart();
  const { items, live } = useLiveShop();
  const [method, setMethod] = useState<FulfilmentKey>("pickup");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  // Keep the cart in step with live Square prices and stock.
  const rows = lines.map((l) => { const it = items.find((i) => i.variationId === l.variationId); return { ...l, price: it?.price ?? l.price, stock: it ? it.stock : live ? 0 : l.quantity }; });
  const sub = rows.reduce((s, r) => s + r.price * r.quantity, 0);
  const fee = FULFILMENT.find((f) => f.key === method)!.fee;
  const tax = Math.round((sub + fee) * HST);
  const blocked = rows.some((r) => r.stock < r.quantity);
  async function checkout() {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/shop/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ method, lines: rows.map((r) => ({ variationId: r.variationId, quantity: r.quantity })) }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.url) { location.href = d.url; return; }
      setError(r.status === 503 && !live ? "Online checkout is being switched on. Message us on WhatsApp or call +1 (437) 237-6895 to buy now." : d.error || "Checkout didn’t start. Please try again.");
    } catch { setError("Checkout didn’t start. Check your connection and try again."); }
    setBusy(false);
  }
  if (!ready) return <div className="shell cart-empty" />;
  if (!rows.length) return (
    <div className="shell cart-empty rise"><Icon name="bag" size={40} /><h1>Your cart is empty</h1><p>Browse tested laptops, workstations and tablets in stock in Toronto.</p><Link className="button" href="/shop">Shop our inventory →</Link></div>
  );
  return (
    <div className="shell cart">
      <div>
        <h1>Your cart</h1>
        {rows.map((r) => (
          <div className="cart-line" key={r.variationId}>
            <Link href={`/shop/${r.slug}`}>{r.image.startsWith("/") ? <Image src={r.image} width={200} height={160} alt="" sizes="96px" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.image} alt="" />}</Link>
            <div>
              <h3><Link href={`/shop/${r.slug}`}>{r.name}</Link></h3>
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
        ))}
        <p className="continue"><Link href="/shop">← Continue shopping</Link></p>
      </div>
      <aside className="summary">
        <h2>How do you want it?</h2>
        <div role="radiogroup" aria-label="Pickup or delivery">
          {FULFILMENT.map((f) => (
            <label key={f.key} className={method === f.key ? "choice on" : "choice"}>
              <input type="radio" name="method" value={f.key} checked={method === f.key} onChange={() => setMethod(f.key)} />
              <div><strong>{f.label} · {f.fee ? money(f.fee) : "Free"}</strong><br />{f.note}</div>
            </label>
          ))}
        </div>
        <div className="row first"><span>Subtotal</span><span>{money(sub)}</span></div>
        <div className="row"><span>{FULFILMENT.find((f) => f.key === method)!.label}</span><span>{fee ? money(fee) : "Free"}</span></div>
        <div className="row"><span>HST (13%)</span><span>{money(tax)}</span></div>
        <div className="row total"><span>Total</span><span>{money(sub + fee + tax)}</span></div>
        <button type="button" className="paybtn" disabled={busy || blocked} onClick={checkout}>{busy ? "Opening secure checkout…" : "Checkout securely with Square ↗"}</button>
        {error && <p className="warn" role="alert">{error}</p>}
        <p className="paynote">Card, Apple Pay or Google Pay on Square’s secure page. We never see your card details.</p>
        <p className="cart-returns"><Icon name="shield" size={15} /><span>Covered by the Toronto Gadgets 15-day warranty (our own, not the manufacturer’s): contact us within 15 days about a major defect. Email us to arrange it. <Link href="/returns">Warranty &amp; returns</Link></span></p>
        <p className="paynote">Buying for a business? <Link href="/contact">Get a quote instead ↗</Link></p>
      </aside>
    </div>
  );
}
