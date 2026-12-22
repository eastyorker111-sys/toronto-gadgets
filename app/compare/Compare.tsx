"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import { addToCart } from "../lib/cart";
import { MAX_COMPARE, setCompare, useCompare } from "../lib/compare";
import { conditionBadge, money, photo, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import { cartLineFor } from "../shop/ProductCard";
// @ts-ignore plain JS module shared with the tests
import { clearBest, goodFor, isComputer, readSpecs, sizeLabel } from "../../shop/specs.mjs";

type Row = { label: string; cells: string[]; best?: number };
const ASK = "Ask us";

function rowsFor(items: ShopItem[]): Row[] {
  const s = items.map((i) => readSpecs(i));
  const col = <T,>(get: (x: ReturnType<typeof readSpecs>) => T) => s.map(get);
  return [
    { label: "Condition", cells: items.map((i) => conditionBadge(i.condition) || ASK) },
    { label: "Processor", cells: col((x) => x.cpuLabel || ASK), best: clearBest(col((x) => x.speed), 0.05) },
    { label: "Memory", cells: col((x) => (x.ram ? `${x.ram} GB` : ASK)), best: clearBest(col((x) => x.ram)) },
    { label: "Storage", cells: col((x) => (x.storage ? `${sizeLabel(x.storage)} SSD` : ASK)), best: clearBest(col((x) => x.storage)) },
    { label: "Graphics", cells: col((x) => x.graphics || ASK) },
    { label: "Screen", cells: s.map((x, i) => (x.screen ? `${x.screen}″${x.sharp && !/2256/.test(x.sharp) ? ` ${x.sharp}` : ""}` : items[i].category === "Desktops" ? "No screen (desktop)" : ASK)) },
    { label: "Touch screen", cells: s.map((x, i) => (x.touch ? "Yes" : items[i].category === "Desktops" ? "No screen (desktop)" : ASK)) },
    { label: "Good for", cells: items.map((i) => goodFor(i)) },
  ].filter((r) => r.cells.some((c) => c !== ASK)); // a row nobody can fill helps nobody
}

function AddButton({ item }: { item: ShopItem }) {
  const [added, setAdded] = useState(false);
  if (!item.stock) return <span className="out">Sold out</span>;
  if (added) return <Link className="tg-btn ghost" href="/cart">View cart</Link>;
  return <button type="button" className="tg-btn" aria-label={`Add ${item.name} to cart`} onClick={() => { addToCart(cartLineFor(item), 1, item.stock); setAdded(true); }}>Add to cart</button>;
}

export default function Compare() {
  const { items } = useLiveShop();
  const picked = useCompare();
  const [ready, setReady] = useState(false);
  const fromLink = useRef(false);
  // A shared link (?items=a,b) wins over what this browser had picked.
  useEffect(() => {
    if (!fromLink.current) {
      fromLink.current = true;
      const slugs = (new URLSearchParams(location.search).get("items") || "").split(",").filter(Boolean);
      if (slugs.length) setCompare(slugs);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) history.replaceState(null, "", picked.length ? `/compare?items=${picked.join(",")}` : "/compare");
  }, [picked, ready]);

  const computers = items.filter((i) => isComputer(i));
  const chosen = ready ? picked.map((s) => computers.find((i) => i.slug === s)).filter((i): i is ShopItem => !!i) : [];
  const left = computers.filter((i) => i.stock && !chosen.some((c) => c.id === i.id)).sort((a, b) => a.name.localeCompare(b.name) || a.price - b.price);
  const shown = chosen.map((c) => c.slug);
  const rows = rowsFor(chosen);
  const picker = chosen.length < MAX_COMPARE && (
    <label className="cmp-add">
      <span>{chosen.length ? "Add another" : "Pick a computer"}</span>
      <select value="" disabled={!ready} onChange={(e) => e.target.value && setCompare([...shown, e.target.value])}>
        <option value="">Choose a computer</option>
        {left.map((i) => <option key={i.id} value={i.slug}>{[i.name, ...i.specs.slice(0, 3)].join(", ")} · {money(i.price)}</option>)}
      </select>
    </label>
  );
  return (
    <div className="shell cmp-page">
      <h1>Side by <em>side.</em></h1>
      <p className="lead">Pick up to three. The dot marks the strongest one in a row.</p>
      {picker}
      {chosen.length > 0 ? (
        <table className="cmp" role="table" style={{ "--n": chosen.length } as React.CSSProperties}>
          <caption className="sr-only">Computers side by side</caption>
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" className="corner" />
              {chosen.map((i) => {
                const img = photo(i);
                return (
                  <th key={i.id} scope="col" role="columnheader">
                    <span className={img.float ? "pic" : "pic flat"}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {img.src.startsWith("/") ? <Image src={img.src} alt="" width={420} height={320} sizes="(max-width:760px) 30vw, 300px" /> : <img src={img.src} alt="" />}
                    </span>
                    <Link href={productHref(i)}>{i.name}</Link>
                    <button type="button" className="rm" aria-label={`Remove ${i.name}`} onClick={() => setCompare(shown.filter((s) => s !== i.slug))}>Remove</button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody role="rowgroup">
            <tr role="row" className="money"><th scope="row" role="rowheader">Price</th>{chosen.map((i) => <td role="cell" key={i.id}>{money(i.price)}</td>)}</tr>
            {rows.map((r) => (
              <tr role="row" key={r.label}>
                <th scope="row" role="rowheader">{r.label}</th>
                {r.cells.map((c, n) => (
                  <td role="cell" key={chosen[n].id} className={r.best === n ? "best" : undefined}>
                    {c === ASK ? <Link href={`/contact?find=${encodeURIComponent(chosen[n].name)}#message`}>{ASK}</Link> : c}
                    {r.best === n && <><i aria-hidden="true" /><span className="sr-only"> (strongest)</span></>}
                  </td>
                ))}
              </tr>
            ))}
            <tr role="row" className="act"><th scope="row" role="rowheader"><span className="sr-only">Buy</span></th>{chosen.map((i) => <td role="cell" key={i.id}><AddButton item={i} /></td>)}</tr>
          </tbody>
        </table>
      ) : (
        <p className="cmp-empty">Tap <b>Compare</b> on any computer in <Link href="/shop?dept=computers">the shop</Link>, or choose one above. Not sure where to start? <Link href="/find">Find your laptop</Link> <Icon name="arrow" size={16} /></p>
      )}
      <p className="cmp-note">Prices are plus tax. “Good for” is our guide from the specs. “Ask us” means the listing doesn’t say, and we’ll check the unit for you.</p>
    </div>
  );
}
