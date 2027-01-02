"use client";
// The laptops on each /software page. Starts from the build's prices and stock, then switches to live ones.
import Image from "next/image";
import Link from "next/link";
import { money, photo, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module shared with the tests
import { sortStock } from "../../shop/requirements.mjs";
// @ts-ignore plain JS module shared with the tests
import { programBySlug } from "../../shop/software.mjs";

type Check = { key: string; state: "yes" | "no" | "near" | "ask"; text: string };
export type Fit = { item: ShopItem; level: string; checks: Check[]; next: Check[] };
type Groups = Record<"recommended" | "minimum" | "near" | "ask", Fit[]>;
const MARK = { yes: "✓", no: "✕", near: "!", ask: "?" } as const;
const SAY = { yes: "Meets it", no: "Doesn't meet it", near: "Just short", ask: "Not in the listing" } as const;
const FIRST = 6;

function Pic({ item, size }: { item: ShopItem; size: number }) {
  const img = photo(item);
  // eslint-disable-next-line @next/next/no-img-element
  return img.src.startsWith("/") ? <Image src={img.src} alt="" width={size} height={size} sizes={`${size}px`} /> : <img src={img.src} alt="" loading="lazy" />;
}

export function Card({ fit, label }: { fit: Fit; label?: string }) {
  const { item, checks } = fit;
  return (
    <li className="sw-card">
      {label && <p className="sw-tag">{label}</p>}
      <Link href={productHref(item)} className="sw-pic" tabIndex={-1} aria-hidden="true"><Pic item={item} size={320} /></Link>
      <h3><Link href={productHref(item)}>{item.name}</Link></h3>
      <p className="sw-sp">{item.specs.slice(0, 4).join(" · ")}</p>
      <ul className="sw-checks">{checks.map((c) => (
        <li key={c.key} className={c.state}><i aria-hidden="true">{MARK[c.state]}</i><span className="sr-only">{SAY[c.state]}: </span>{c.text}</li>
      ))}</ul>
      <div className="sw-row"><b>{money(item.price)}</b><Link className="tg-btn" href={productHref(item)} aria-label={`See ${item.name}, ${money(item.price)}`}>See it</Link></div>
    </li>
  );
}

export function Group({ title, note, list, closed }: { title: string; note?: string; list: Fit[]; closed?: boolean }) {
  if (!list.length) return null;
  const head = <><h2>{title}</h2>{note && <p className="sw-note">{note}</p>}</>;
  const cards = (l: Fit[]) => <ul className="sw-grid">{l.map((f) => <Card key={f.item.id} fit={f} />)}</ul>;
  return (
    <section className="shell sw-group">
      {head}
      {closed ? <details><summary>Show these laptops</summary>{cards(list)}</details> : <>
        {cards(list.slice(0, FIRST))}
        {list.length > FIRST && <details><summary>Show the rest</summary>{cards(list.slice(FIRST))}</details>}
      </>}
    </section>
  );
}

export default function SoftwareStock({ slug }: { slug: string }) {
  const { items } = useLiveShop();
  const p = programBySlug(slug)!;
  const g = sortStock(items, p) as Groups;
  const ready = g.recommended.length + g.minimum.length + g.near.length;
  return (
    <div id="stock">
      <Group title={`Meets what ${p.maker} recommends`} list={g.recommended} />
      <Group title={`Meets ${p.maker}'s ${p.tiers[0].toLowerCase().includes("list") ? "list" : "starting level"}`} list={g.minimum} />
      <Group title={slug === "solidworks" ? "Not on the certified list" : "Fits, with a slower base speed"} note={p.near} list={g.near} />
      <Group title="Ask us about these" note="They could fit, but something you need to know isn't in the listing yet. Ask and we'll look at the laptop itself." list={g.ask} closed={ready > 0} />
      {ready + g.ask.length === 0 && <p className="shell us-empty">Nothing here fits today. <Link href="/request?kind=laptop">Tell us what you need</Link> and we&apos;ll look for it.</p>}
    </div>
  );
}

/** One program on the /software page, with the lowest-priced laptop that fits it. */
export function ProgramCard({ slug }: { slug: string }) {
  const { items } = useLiveShop();
  const p = programBySlug(slug)!;
  const g = sortStock(items, p) as Groups;
  // SolidWorks: only a laptop on its certified list counts as a fit here.
  const best = [...g.recommended, ...g.minimum, ...(slug === "solidworks" ? [] : g.near)].sort((a, b) => a.item.price - b.item.price)[0];
  return (
    <li className="sw-prog">
      <Link href={`/software/${slug}`}>
        {best && <span className="sw-pic"><Pic item={best.item} size={260} /></span>}
        <b>{p.name}</b>
        <span>{best ? `Laptops from ${money(best.item.price)}` : "Ask us to find one"}</span>
      </Link>
    </li>
  );
}
