"use client";
// Pick items, see the quote build up, download the PDF (worker/quote.ts writes it).
// The address can fill it in: see readQuoteAddress in shop/quote.mjs.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { catLabel, grade, money, photo, productHref, shopItems, type ShopItem } from "../lib/shop";
// @ts-ignore plain JS module shared with the Worker
import { TYPES, allowedFor, MAX_LINES, MAX_QTY, buildQuote, clampQty, dollars, fillFromStock, isComputerCat, readQuoteAddress, stockText } from "../../shop/quote.mjs";
// @ts-ignore plain JS module shared with the Worker
import { PROVINCES } from "../../shop/customer.mjs";

type Line = { sku: string; qty: number };
type Done = { number: string; kind: string; total: number; file: string; href: string; pics: ShopItem[] };
const FAILED = "We could not make the quote just now. Please try again, or email info@torontogadgets.com.";
const SHOWN = 12;

function Pic({ p, size }: { p: ShopItem; size: number }) {
  const img = photo(p);
  // eslint-disable-next-line @next/next/no-img-element
  return img.src.startsWith("/") ? <Image src={img.src} width={size} height={size} alt="" sizes={`${size}px`} /> : <img src={img.src} width={size} height={size} alt="" loading="lazy" />;
}

/** Grant forms take JPG, not WebP, so the picture is redrawn on white. */
async function savePicture(p: ShopItem) {
  const src = photo(p).src;
  try {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/jpeg", 0.9); a.download = `${p.sku}-${p.slug}.jpg`; a.click();
  } catch { window.open(src, "_blank", "noopener"); }
}

export default function QuoteBuilder() {
  const [stock, setStock] = useState<ShopItem[]>(shopItems);
  const [type, setType] = useState("office");
  const [lines, setLines] = useState<Line[]>([]);
  const [need, setNeed] = useState("1");
  const [max, setMax] = useState("");
  const [newOnly, setNewOnly] = useState(false);
  const [kind, setKind] = useState("computers");
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const [province, setProvince] = useState("");
  const [who, setWho] = useState({ who: "", contact: "", email: "", reference: "" });
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState<{ text: string; field?: string }>({ text: "" });
  const [done, setDone] = useState<Done | null>(null);
  const [atPaper, setAtPaper] = useState(false);
  const paper = useRef<HTMLFormElement>(null);
  const hp = useRef<HTMLInputElement>(null);
  const doneBox = useRef<HTMLDivElement>(null);
  const t = TYPES[type];

  useEffect(() => {
    const a = readQuoteAddress(window.location.search);
    setType(a.type);
    setNeed(String(a.qty));
    setLines(a.items);
    if (a.org) setWho((w) => ({ ...w, who: a.org }));
    fetch("/api/shop/catalog", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d?.items?.length) return;
      // Live price and stock on top of the built page's own photos.
      const built = new Map(shopItems.map((i) => [i.sku, i]));
      setStock(d.items.map((i: ShopItem) => ({ ...built.get(i.sku), ...i, localImage: built.get(i.sku)?.localImage ?? i.localImage })));
    }).catch(() => {});
  }, []);
  // The phone bar steps aside once the quote itself is on screen.
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setAtPaper(e.isIntersecting || e.boundingClientRect.top < 0));
    if (paper.current) o.observe(paper.current);
    return () => o.disconnect();
  }, []);
  // A change after downloading means the PDF no longer matches what is on screen.
  useEffect(() => { setDone(null); }, [lines, province, type]);
  useEffect(() => { if (done) doneBox.current?.scrollIntoView({ block: "center" }); }, [done]);

  const items = useMemo(() => stock.filter((i) => allowedFor(type, i)), [stock, type]);
  const bySku = useMemo(() => new Map(items.map((i) => [i.sku, i])), [items]);
  const quote = useMemo(() => buildQuote(lines, items, province), [lines, items, province]);
  const ceiling = Math.max(0, Math.round(Number(max) * 100)) || 0;
  const found = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => i.sku && (kind === "computers") === isComputerCat(i.category) && (!newOnly || i.condition === "New") && (!ceiling || i.price <= ceiling)
      && words.every((w) => `${i.name} ${i.specs.join(" ")} ${catLabel(i.category)}`.toLowerCase().includes(w)))
      .sort((a, b) => Number(!a.stock) - Number(!b.stock) || a.price - b.price);
  }, [items, q, kind, newOnly, ceiling]);

  const setQty = (sku: string, qty: number) => setLines((l) => l.map((x) => (x.sku === sku ? { ...x, qty: clampQty(qty) } : x)));
  const drop = (sku: string) => setLines((l) => l.filter((x) => x.sku !== sku));
  const add = (sku: string) => {
    setNote("");
    if (lines.length >= MAX_LINES) { setNote(`One quote holds ${MAX_LINES} different items. Make a second one for the rest.`); return; }
    setLines((l) => [...l, { sku, qty: 1 }]);
  };
  const fill = () => {
    const want = clampQty(need), got: Line[] = fillFromStock(items, want, ceiling, newOnly);
    const n = got.reduce((s, l) => s + l.qty, 0);
    if (!n) { setNote("Nothing in stock fits that today. Try a higher price, or pick one below and we’ll look for more."); return; }
    setLines(got);
    setNote(n < want ? `We have ${n} that fit today. For the other ${want - n}, raise the number on any laptop and we’ll look for matching ones.` : "");
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!quote.lines.length) { setError({ text: "Please add at least one item first." }); return; }
    setError({ text: "" }); setState("sending");
    try {
      const r = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...who, type, province, lines, website: hp.current?.value ?? "" }) });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        setError({ text: d.error || FAILED, field: d.field });
      } else {
        const href = URL.createObjectURL(await r.blob()), file = r.headers.get("X-Quote-File") || "quote.pdf";
        setDone({ href, file, number: r.headers.get("X-Quote-Number") || "", kind: r.headers.get("X-Quote-Kind") || "Quote", total: Number(r.headers.get("X-Quote-Total")), pics: quote.lines.map((l: Line) => bySku.get(l.sku)!).filter((p: ShopItem) => !photo(p).placeholder) });
        const a = document.createElement("a"); a.href = href; a.download = file; a.click();
      }
    } catch { setError({ text: FAILED }); }
    setState("idle");
  }
  const box = (k: keyof typeof who, label: React.ReactNode, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label>{label}
      <input value={who[k]} onChange={(e) => setWho({ ...who, [k]: e.target.value })} aria-invalid={error.field === k || undefined} {...props} />
    </label>
  );

  return (
    <div className="shell qt-main">
      <div className="qt-pick">
        <fieldset className="qt-type">
          <legend>Who is it for?</legend>
          {Object.entries(TYPES as Record<string, { label: string }>).map(([k, v]) => (
            <label key={k}><input type="radio" name="qt-type" checked={type === k} onChange={() => setType(k)} /><span>{v.label}</span></label>
          ))}
        </fieldset>
        {t.newOnly && <p className="qt-new">Ontario’s disability funding for students doesn’t cover second-hand equipment, so only new items show here. Your school decides what it approves, so please check with your advisor.</p>}

        <section aria-labelledby="qt-fill-h" className="qt-fill">
          <h2 id="qt-fill-h">Let us pick for you</h2>
          <p>Our lowest prices in stock today, 16 GB memory or more.</p>
          <div className="row">
            <label>How many laptops? <input type="number" inputMode="numeric" min={1} max={MAX_QTY} value={need} onChange={(e) => setNeed(e.target.value)} /></label>
            <label>Most you’d pay each <input type="number" inputMode="numeric" min={0} step={50} placeholder="Any price" value={max} onChange={(e) => setMax(e.target.value)} /></label>
            {!t.newOnly && <label className="tick"><input type="checkbox" checked={newOnly} onChange={(e) => setNewOnly(e.target.checked)} /> New only</label>}
            <button type="button" className="mbtn" onClick={fill}>Fill my quote</button>
          </div>
          <p className="qt-note" role="status">{note}</p>
        </section>

        <section aria-labelledby="qt-list-h">
          <h2 id="qt-list-h">Or choose your own</h2>
          <div className="qt-bar">
            <input type="search" aria-label="Search items" placeholder="ThinkPad, 32 GB, i7…" value={q} onChange={(e) => { setQ(e.target.value); setAll(false); }} />
            <select aria-label="Kind of item" value={kind} onChange={(e) => { setKind(e.target.value); setAll(false); }}>
              <option value="computers">Computers</option><option value="other">Accessories and more</option>
            </select>
          </div>
          <ul className="qt-list">
            {(all ? found : found.slice(0, SHOWN)).map((p) => {
              const on = lines.some((l) => l.sku === p.sku);
              return (
                <li key={p.sku}>
                  <span className="pic" aria-hidden="true"><Pic p={p} size={96} /></span>
                  <span className="tx">
                    <Link href={productHref(p)} target="_blank" prefetch={false}><b>{p.name}</b></Link>
                    <small>{p.specs.slice(0, 4).join(" · ")}</small>
                    <small>{grade(p.condition).label} · {p.stock ? `${p.stock} in stock` : "None today, we can look"}</small>
                  </span>
                  <span className="pr">{money(p.price)}</span>
                  <button type="button" aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${p.name}, ${p.specs.slice(0, 3).join(", ")}`} onClick={() => (on ? drop(p.sku) : add(p.sku))}>{on ? "Added ✓" : "Add"}</button>
                </li>
              );
            })}
          </ul>
          {!found.length && <p>Nothing matches that. <Link href="/request?use=business">Tell us what you need</Link> and we’ll look for it.</p>}
          {found.length > SHOWN && !all && <button type="button" className="mbtn o" onClick={() => setAll(true)}>Show all {found.length}</button>}
        </section>
      </div>

      <form ref={paper} id="your-quote" className="qt-paper" onSubmit={send} aria-labelledby="qt-paper-h">
        <div className="top"><h2 id="qt-paper-h">{quote.firm ? "Your quote" : "Your estimate"}</h2><span>Toronto Gadgets</span></div>
        {!quote.lines.length ? <p className="empty">Add a laptop and the numbers show up here.</p> : (
          <ul className="lines">
            {quote.lines.map((l: any) => (
              <li key={l.sku}>
                <span className="tx"><b>{l.name}</b><small>{l.specs.slice(0, 3).join(" · ")}</small><small className={l.toFind ? "find" : ""}>{stockText(l)}</small></span>
                <span className="qty">
                  <button type="button" aria-label={`One less ${l.name}`} onClick={() => (l.qty > 1 ? setQty(l.sku, l.qty - 1) : drop(l.sku))}>−</button>
                  <input type="number" inputMode="numeric" min={1} max={MAX_QTY} aria-label={`How many ${l.name}`} value={l.qty} onChange={(e) => setQty(l.sku, Number(e.target.value))} />
                  <button type="button" aria-label={`One more ${l.name}`} onClick={() => setQty(l.sku, l.qty + 1)}>+</button>
                </span>
                <span className="amt">{dollars(l.total)}</span>
              </li>
            ))}
          </ul>
        )}
        {quote.missing.length > 0 && <p className="find">{quote.missing.length === 1 ? "One item" : `${quote.missing.length} items`} {quote.missing.length === 1 ? "is" : "are"} {t.newOnly ? "not sold as new, or no longer in the shop" : "no longer in the shop"}. <button type="button" className="lk" onClick={() => quote.missing.forEach(drop)}>OK, take {quote.missing.length === 1 ? "it" : "them"} out</button></p>}
        <label className="dl">Delivery
          <select value={province} onChange={(e) => setProvince(e.target.value)}>
            <option value="">Pickup in East York, free</option>
            {(PROVINCES as string[]).map((p) => <option key={p} value={p}>Canada Post to {p}, tracked</option>)}
          </select>
        </label>
        <dl>
          {quote.discount > 0 && <div><dt>Bulk price, {quote.percent}% off computers</dt><dd>−{dollars(quote.discount)}</dd></div>}
          {quote.shipping > 0 && <div><dt>Delivery</dt><dd>{dollars(quote.shipping)}</dd></div>}
          <div><dt>Before tax</dt><dd>{dollars(quote.beforeTax)}</dd></div>
          <div><dt>{quote.taxLabel}</dt><dd>{dollars(quote.tax)}</dd></div>
          <div className="sum"><dt>Total</dt><dd>{dollars(quote.total)}</dd></div>
        </dl>
        {!quote.firm && <p className="find">{quote.toFind} of {quote.units} need to be found, so the PDF will say “Estimate”. We confirm the exact items and price in writing before you pay.</p>}
        <div className="who">
          {box("who", t.who, { required: true, maxLength: 100, autoComplete: type === "student" ? "name" : "organization" })}
          {type !== "student" && box("contact", <>Your name <small>(optional)</small></>, { maxLength: 80, autoComplete: "name" })}
          {box("email", "Your email", { required: true, type: "email", maxLength: 120, autoComplete: "email" })}
          {box("reference", <>{t.ref} <small>(optional)</small></>, { maxLength: 100 })}
          <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        </div>
        {error.text && <p className="err" role="alert">{error.text}</p>}
        <button type="submit" className="mbtn" disabled={state === "sending"}>{state === "sending" ? "Writing it up…" : "Download my PDF"}</button>
        <p className="fine">Free, nothing to sign. We get a copy, and use your email only for this quote.</p>
        {done && (
          <div className="done" role="status" ref={doneBox}>
            <h3>{done.kind} {done.number} is ready.</h3>
            <p>Total {dollars(done.total)} with tax. It should be in your downloads. <a href={done.href} download={done.file}>Save it again</a></p>
            {done.pics.length > 0 && type !== "office" && (
              <div><p>Does your form ask for a picture of each item?</p>{done.pics.map((p) => <button key={p.sku} type="button" className="lk" onClick={() => savePicture(p)}>Save {p.name} picture ({p.specs.slice(0, 2).join(", ")})</button>)}</div>
            )}
            <p>Ready to order, or want to change something? Email <a href={`mailto:info@torontogadgets.com?subject=${encodeURIComponent(`${done.kind} ${done.number}`)}`}>info@torontogadgets.com</a> or call <a href="tel:+14372376895">(437) 237-6895</a>.</p>
          </div>
        )}
      </form>
      {quote.units > 0 && !atPaper && <a className="qt-mini" href="#your-quote"><span>{quote.units} {quote.units === 1 ? "item" : "items"}, {dollars(quote.total)} with tax</span><b>See my quote ↓</b></a>}
    </div>
  );
}
