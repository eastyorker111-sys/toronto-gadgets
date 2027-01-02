"use client";
// The owner's private buying page. Opened once with #key=<private key>, then this browser remembers it.
// The list is only sent to our own Worker (worker/buying.ts), which does the sums and keeps no copy of it.
import { useCallback, useEffect, useRef, useState } from "react";
import { money } from "../lib/shop";
// @ts-ignore plain JS module with its own tests
import { sheetText } from "../../shop/sheet.mjs";

const KEY = "tg-buying-key", LAST = "tg-buying-list";
type Table = Record<string, number>;
type Settings = { margin: number; closeCut: number; other: number; cardPercent: number; cardFixed: number; tax: number; parts: { charger: number; ssd: Table; ddr4: Table; ddr5: Table } };
type Row = {
  raw: string; name: string; qty: number; ask: number | null; status: "ok" | "ask" | "skip" | "none"; why: string; max: number | null; notes: string[]; how?: string; firm?: boolean;
  like?: { sku: string; name: string; specs: string; condition: string; price: number; stock: number; slug: string }; sell?: number; verdict?: "buy" | "check" | "high" | null;
  costs?: { profit: number; card: number; other: number; parts: number; extras: number };
};
type Result = { results: Row[]; unread: string[]; more: boolean; usd: boolean; totals: { units: number; priced: number; max: number; sell: number; ask: number | null } };

const EXAMPLE = "10 x ThinkPad T14 Gen 2 i5-1145G7 16GB 256GB $320\nDell Latitude 5430 i5 16GB 512GB qty 12 $340\nSurface Laptop 4 15\" i7 16GB 256GB $450";
const size = (gb: string) => (Number(gb) >= 1024 ? `${Number(gb) / 1024} TB` : `${gb} GB`);
const verdict = (r: Row): [string, string] =>
  r.status === "skip" ? ["Leave it", "no"] : r.status !== "ok" ? [r.status === "ask" ? "Ask first" : "No price", "hm"]
    : r.verdict === "buy" ? ["Buy", "yes"] : r.verdict === "high" ? [`${money(r.ask! - r.max!)} too high`, "no"] : r.verdict === "check" ? ["Check first", "hm"] : r.firm ? ["", ""] : ["Check first", "hm"];

function Num({ label, value, onChange, unit, max }: { label: string; value: number | string; onChange: (v: string) => void; unit: string; max: number }) {
  return <label>{label} ({unit})<input type="number" inputMode="decimal" min={0} max={max} step="any" required value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}

export default function Buying() {
  const [key, setKey] = useState("");
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("Opening…");
  const [text, setText] = useState("");
  const [bring, setBring] = useState("");
  const [set, setSet] = useState<any>(null);
  const [out, setOut] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);

  const call = useCallback(async (k: string, body?: object) => {
    try {
      const r = await fetch("/api/buying", { cache: "no-store", headers: { "x-tg-key": k, "Content-Type": "application/json" }, ...(body ? { method: "POST", body: JSON.stringify(body) } : {}) });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "That didn’t work. Please try again."); return null; }
      setMsg("");
      return d;
    } catch { setMsg("No connection. Please try again."); return null; }
  }, []);
  useEffect(() => {
    const start = async () => {
      const h = new URLSearchParams(window.location.hash.slice(1));
      let k = h.get("key") || "";
      try { if (k) localStorage.setItem(KEY, k); else k = localStorage.getItem(KEY) || ""; setText((t) => t || localStorage.getItem(LAST) || ""); } catch {}
      if (window.location.hash) history.replaceState(null, "", window.location.pathname);
      if (!k) { setMsg("This page is private. Open it with the private link first, and this device will remember it."); return; }
      setKey(k);
      const d = await call(k);
      if (d) { setSet(d.settings); setOpen(true); }
    };
    start();
    window.addEventListener("hashchange", start);
    return () => window.removeEventListener("hashchange", start);
  }, [call]);

  if (!open) return <div className="shell pc"><h1>What to pay</h1><p role="status">{msg}</p></div>;

  const run = async (list = text) => {
    if (!list.trim()) { setMsg("Paste the seller’s list first."); return; }
    setBusy(true); setMsg("Working it out…");
    try { localStorage.setItem(LAST, list); } catch {}
    const d = await call(key, { text: list, bringCost: Number(bring) || 0, settings: set });
    setBusy(false);
    if (!d) return;
    setSet(d.settings as Settings); setOut(d.results ? d : null);
    requestAnimationFrame(() => top.current?.focus());
  };
  const load = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5_000_000) { setMsg("That file is too big. Copy the rows and paste them instead."); return; }
    try {
      const t: string = /\.xlsx$/i.test(f.name) ? await sheetText(await f.arrayBuffer()) : /\.(csv|tsv|txt)$/i.test(f.name) ? await f.text() : "";
      if (!t.trim()) throw new Error("empty");
      setText(t); await run(t);
    } catch { setMsg("I can read Excel (.xlsx), CSV and text files. For anything else, copy the rows and paste them here."); }
  };
  const put = (k: string, v: string) => setSet({ ...set, [k]: v });
  const part = (t: "ssd" | "ddr4" | "ddr5", k: string, v: string) => setSet({ ...set, parts: { ...set.parts, [t]: { ...set.parts[t], [k]: v } } });
  const t = out?.totals;
  const copy = () => {
    const rows = [["Computer", "Units", "They ask", "Most to pay", "We sell at", "Goes by", "Note"], ...out!.results.map((r) => [r.raw, r.qty, r.ask === null ? "" : r.ask / 100, r.max === null ? "" : r.max / 100, r.sell ? r.sell / 100 : "", r.like ? `${r.like.name} (${r.like.sku})` : "", [r.why, ...r.notes].filter(Boolean).join(" ")])];
    navigator.clipboard.writeText(rows.map((r) => r.map((c) => String(c).replace(/[\t\n]/g, " ")).join("\t")).join("\n")).then(() => setMsg("Copied. Paste it into a sheet."), () => setMsg("Copying didn’t work in this browser."));
  };

  return (
    <div className="shell pc by">
      <h1>What to pay</h1>
      <p>Paste a seller’s list. You get the most to pay for each computer, worked out from your own shop prices today.</p>
      <form className="top" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <label className="wide">Seller’s list, one computer per line<textarea rows={8} value={text} placeholder={EXAMPLE} onChange={(e) => setText(e.target.value)} spellCheck={false} /></label>
        <label>Or a file (Excel, CSV)<input type="file" accept=".xlsx,.csv,.tsv,.txt" onChange={(e) => { load(e.target.files?.[0]); e.target.value = ""; }} /></label>
        <Num label="Profit to keep" unit="% of your price" max={80} value={set?.margin ?? ""} onChange={(v) => put("margin", v)} />
        <label>Cost to get the whole lot here ($)<input type="number" inputMode="decimal" min={0} step="any" placeholder="0" value={bring} onChange={(e) => setBring(e.target.value)} /></label>
        <button className="mbtn" type="submit" disabled={busy}>{busy ? "Working…" : "Show what to pay"}</button>
      </form>
      <p className="msg" role="status" aria-live="polite">{msg}</p>

      {out && t && <>
        <h2 ref={top} tabIndex={-1}>{t.priced ? <>Pay up to {money(t.max)} for {t.priced === t.units ? (t.units === 1 ? "it" : `all ${t.units}`) : `${t.priced} of the ${t.units}`}</> : "Nothing here to pay for yet"}</h2>
        {t.priced > 0 && <p>They would sell for about {money(Math.round(t.sell / 100) * 100)} before tax.{t.ask !== null && ` The seller asks ${money(t.ask)} for everything.`} Prices here are before HST.</p>}
        {out.usd && <p className="msg">The list mentions US dollars. Everything here is in Canadian dollars, so convert their prices first.</p>}
        {out.more && <p className="msg">Only the first 400 lines were read.</p>}
        <div className="scroll"><table className="tb">
          <thead><tr><th>Computer</th><th className="n">Units</th><th className="n">They ask</th><th className="n">Most to pay</th><th>Answer</th></tr></thead>
          <tbody>{out.results.map((r, i) => {
            const [word, tone] = verdict(r);
            return (
              <tr key={i}>
                <td><b>{r.name}</b><small>{r.raw}</small>
                  {r.status === "ok" && r.how !== "Same model" && r.like && <small className="nt">{r.how}: {r.like.name}, {money(r.like.price)}.</small>}
                  {r.why && <small className="nt">{r.why}</small>}
                  {r.notes.map((n) => <small className="nt" key={n}>{n}</small>)}
                  {r.status === "ok" && r.like && r.costs && <details><summary>How this was worked out</summary>
                    <p>{r.how}: <a href={`/shop/${r.like.slug}`} target="_blank" rel="noreferrer">{r.like.name}</a> ({r.like.sku}), {r.like.specs}. {r.like.condition}, {money(r.like.price)}{r.like.stock ? "" : ", sold out"}.</p>
                    <ul>
                      <li><span>Counted selling price</span><span>{money(r.sell!)}</span></li>
                      <li><span>Your profit</span><span>− {money(r.costs.profit)}</span></li>
                      <li><span>Card fee</span><span>− {money(r.costs.card)}</span></li>
                      <li><span>Box, cable and small costs</span><span>− {money(r.costs.other)}</span></li>
                      {r.costs.parts > 0 && <li><span>Parts</span><span>− {money(r.costs.parts)}</span></li>}
                      {r.costs.extras > 0 && <li><span>Charger and getting it here</span><span>− {money(r.costs.extras)}</span></li>}
                      <li><b>Most to pay, rounded down to $5</b><b>{money(r.max!)}</b></li>
                    </ul></details>}
                </td>
                <td className="n" data-l="Units">{r.qty}</td>
                <td className="n" data-l="They ask">{r.ask === null ? "–" : money(r.ask)}</td>
                <td className="n most" data-l="Most to pay">{r.max === null ? "–" : money(r.max)}</td>
                <td data-l="Answer">{word && <span className={`tag ${tone}`}>{word}</span>}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
        {out.results.length > 0 && <button type="button" className="lk" onClick={copy}>Copy as a table</button>}
        {out.unread.length > 0 && <><h2>Lines with no computer I know</h2><ul className="un">{out.unread.map((u, i) => <li key={i}>{u}</li>)}</ul></>}
      </>}

      {set?.parts && <details className="cost"><summary>Your costs and part prices</summary>
        <p>These come off every price. Change any number and it is saved the next time you press the button.</p>
        <form onSubmit={(e) => { e.preventDefault(); run(); }}>
          <Num label="Box, cable, small costs" unit="$ each" max={500} value={set.other} onChange={(v) => put("other", v)} />
          <Num label="Charger, if missing" unit="$" max={500} value={set.parts.charger} onChange={(v) => setSet({ ...set, parts: { ...set.parts, charger: v } })} />
          <Num label="Less for models you don’t list" unit="%" max={60} value={set.closeCut} onChange={(v) => put("closeCut", v)} />
          <Num label="Card fee" unit="%" max={10} value={set.cardPercent} onChange={(v) => put("cardPercent", v)} />
          <Num label="Card fee, fixed part" unit="$" max={5} value={set.cardFixed} onChange={(v) => put("cardFixed", v)} />
          <Num label="Tax the card fee is also charged on" unit="%" max={20} value={set.tax} onChange={(v) => put("tax", v)} />
          {([["ssd", "SSD"], ["ddr4", "DDR4 memory"], ["ddr5", "DDR5 memory"]] as const).map(([k, l]) => <fieldset key={k}><legend>{l}</legend>{Object.entries(set.parts[k]).map(([s, v]) => <Num key={s} label={size(s)} unit="$" max={5000} value={v as number} onChange={(x) => part(k, s, x)} />)}</fieldset>)}
          <button className="mbtn" type="submit" disabled={busy}>Save and work it out again</button>
        </form>
      </details>}
    </div>
  );
}
