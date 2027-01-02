"use client";
// The owner's private page: who has a link and how many sales each one sent. Opened once with #key=<private key>,
// then this browser remembers it. Data and changes go through /api/ref/admin (worker/refs.ts).
import { useCallback, useEffect, useState } from "react";
import { money } from "../../lib/shop";
// @ts-ignore plain JS module shared with the Worker
import { counts, normRef, payCents } from "../../../shop/refs.mjs";
// @ts-ignore plain JS module shared with the Worker
import { BENEFITS, GROUP_START, groupReport, readBenefit } from "../../../shop/groups.mjs";

const KEY = "tg-partner-key";
type Link = { code: string; kind: "partner" | "group"; name: string; active: number };
type Sale = { order_id: string; code: string; number: string; items: number; total: number; refunded: number; paid_out: number; sold_at: string };
type Pay = { kind: "fixed" | "percent"; value: number } | null;
/** Groups get the short address that opens the shop (public/_redirects). */
const link = (c: string, kind?: string) => (kind === "group" ? `https://torontogadgets.com/g/${c}` : `https://torontogadgets.com/?ref=${c}`);
type Data = { links: Link[]; sales: Sale[]; pay: Pay; benefits?: Record<string, string> };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Toronto", month: "short", day: "numeric", year: "numeric" });

export default function Count() {
  const [key, setKey] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [msg, setMsg] = useState("Opening…");
  const [name, setName] = useState("");
  const [kind, setKind] = useState("partner");
  const [payKind, setPayKind] = useState("fixed");
  const [payValue, setPayValue] = useState("");
  const call = useCallback(async (k: string, body?: object) => {
    try {
      const r = await fetch("/api/ref/admin", { cache: "no-store", headers: { "x-tg-key": k, "Content-Type": "application/json" }, ...(body ? { method: "POST", body: JSON.stringify(body) } : {}) });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "That didn’t work. Please try again."); return null; }
      setData(d); setMsg("");
      return d as Data;
    } catch { setMsg("No connection. Please try again."); return null; }
  }, []);
  useEffect(() => {
    const open = async () => {
      const h = new URLSearchParams(window.location.hash.slice(1));
      let k = h.get("key") || "";
      try { if (k) localStorage.setItem(KEY, k); else k = localStorage.getItem(KEY) || ""; } catch {}
      if (h.get("add")) setName(h.get("add")!.slice(0, 80));
      if (window.location.hash) history.replaceState(null, "", window.location.pathname);
      if (!k) { setMsg("This page is private. Open it with the private link first, and this device will remember it."); return; }
      setKey(k);
      const d = await call(k);
      if (d?.pay) { setPayKind(d.pay.kind); setPayValue(String(d.pay.value)); }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [call]);

  if (!data) return <div className="shell pc"><h1>Partner sales</h1><p role="status">{msg}</p></div>;
  const act = (body: object) => call(key, body);
  const kindOf = new Map(data.links.map((l) => [l.code, l]));
  const href = (c: string) => link(c, kindOf.get(c)?.kind);
  const report = async (l: Link) => {
    const text: string = groupReport(l.name, data.sales.filter((s) => s.code === l.code));
    const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
    setMsg(ok ? `Report for ${l.name} copied. Totals only, no names.` : text);
  };
  const copy = (c: string) => navigator.clipboard.writeText(href(c)).then(() => setMsg(`Copied: ${href(c)}`), () => setMsg(href(c)));
  const owed = (s: Sale) => (kindOf.get(s.code)?.kind === "partner" ? payCents(data.pay, s) as number | null : null);

  const table = (k: "partner" | "group", empty: string) => {
    const rows = data.links.filter((l) => l.kind === k);
    if (!rows.length) return <p>{empty}</p>;
    return (
      <div className="scroll"><table className="tb">
        <thead><tr><th>Name and link</th><th className="n">Sales</th><th className="n">Sold, before tax</th>{k === "partner" && data.pay && <th className="n">Still to pay</th>}<th /></tr></thead>
        <tbody>{rows.map((l) => {
          const mine = data.sales.filter((s) => s.code === l.code), good = mine.filter((s) => counts(s));
          return (
            <tr key={l.code} className={l.active ? "" : "off"}>
              <td><b>{l.name}</b>{!l.active && " (off)"}<small>{href(l.code)}</small>{k === "group" && <label className="ben">Extra for members<select value={readBenefit(data.benefits?.[l.code] ?? GROUP_START)} onChange={(e) => act({ action: "benefit", code: l.code, benefit: e.target.value })}>{Object.entries(BENEFITS as Record<string, { label: string }>).map(([v, b]) => <option key={v} value={v}>{b.label}</option>)}</select></label>}</td>
              <td className="n" data-l="Sales">{good.length}</td>
              <td className="n" data-l="Sold, before tax">{money(good.reduce((t, s) => t + s.items, 0))}</td>
              {k === "partner" && data.pay && <td className="n" data-l="Still to pay">{money(mine.filter((s) => !s.paid_out).reduce((t, s) => t + (owed(s) || 0), 0))}</td>}
              <td><button type="button" className="lk" onClick={() => copy(l.code)}>Copy link</button>{k === "group" && <button type="button" className="lk" onClick={() => report(l)}>Copy report</button>}<button type="button" className="lk" onClick={() => act({ action: "active", code: l.code, on: !l.active })}>{l.active ? "Turn off" : "Turn on"}</button></td>
            </tr>
          );
        })}</tbody>
      </table></div>
    );
  };
  return (
    <div className="shell pc">
      <h1>Partner sales</h1>
      <p>Each paid website order that came through someone’s link. Refunded orders don’t count.</p>
      <p className="msg" role="status" aria-live="polite">{msg}</p>
      <h2>Partners</h2>
      {table("partner", "No partners yet. Add the first one below.")}
      {data.links.some((l) => l.kind === "group") && <><h2>Companies and groups</h2><p>Each link opens the shop with the group’s name on it. Members get free delivery in Ontario and Quebec unless you change it here. You pay the postage on those orders.</p>{table("group", "")}</>}
      <h2>Add someone</h2>
      <form onSubmit={async (e) => { e.preventDefault(); const d = await act({ action: "add", name, kind }); if (d) { setName(""); const to = link(normRef(name), kind); await navigator.clipboard.writeText(to).catch(() => {}); setMsg(`Link ready: ${to}`); } }}>
        <label>Name<input value={name} required minLength={2} maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
        <label>Who are they?<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="partner">Partner (IT, repairs, tutor)</option><option value="group">Company or group</option></select></label>
        <button className="mbtn" type="submit">Add</button>
      </form>
      {normRef(name) && <p>Their link will be {link(normRef(name), kind)}</p>}
      <h2>Orders</h2>
      {data.sales.length ? (
        <div className="scroll"><table className="tb">
          <thead><tr><th>Date</th><th>Order</th><th>Sent by</th><th className="n">Sold, before tax</th><th className="n">Thank-you</th><th className="n">Paid them</th></tr></thead>
          <tbody>{data.sales.map((s) => {
            const o = owed(s), full = !counts(s);
            return (
              <tr key={s.order_id} className={full ? "off" : ""}>
                <td>{day(s.sold_at)}</td><td>#{s.number}{full ? " (refunded)" : s.refunded > 0 ? ` (${money(s.refunded)} refunded)` : ""}</td><td>{kindOf.get(s.code)?.name || s.code}</td>
                <td className="n" data-l="Sold, before tax">{money(s.items)}</td>
                <td className="n" data-l="Thank-you">{o === null ? "–" : money(o)}</td>
                <td className="n" data-l="Paid them"><label className="tick"><input type="checkbox" checked={!!s.paid_out} aria-label={`Paid for order ${s.number}`} onChange={(e) => act({ action: "paid", order: s.order_id, on: e.target.checked })} /></label></td>
              </tr>
            );
          })}</tbody>
        </table></div>
      ) : <p>No orders through a link yet.</p>}
      <h2>Thank-you per sale</h2>
      <p>{data.pay ? `Now ${data.pay.kind === "percent" ? `${data.pay.value}% of the items, before tax` : `${money(data.pay.value * 100)} for each order`}.` : "Not set yet."} Only you see this. It only adds up what you owe; you pay partners yourself.</p>
      <form className="pay" onSubmit={async (e) => { e.preventDefault(); if (await act({ action: "pay", kind: payKind, value: Number(payValue) })) setMsg("Saved."); }}>
        <label>How<select value={payKind} onChange={(e) => setPayKind(e.target.value)}><option value="fixed">Dollars per order</option><option value="percent">Percent of the items</option></select></label>
        <label>Amount<input type="number" inputMode="decimal" min={0} step="0.5" value={payValue} onChange={(e) => setPayValue(e.target.value)} /></label>
        <button className="mbtn" type="submit">Save</button>
      </form>
    </div>
  );
}
