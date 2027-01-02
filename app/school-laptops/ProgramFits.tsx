"use client";
// Live stock checked against one program's published list (shop/school-fit.mjs).
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { grade, money, photo, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module shared with the tests
import { rankFits } from "../../shop/school-fit.mjs";
// @ts-ignore plain JS module shared with the cart and the Worker
import { possible, upgradesFor } from "../../shop/upgrades.mjs";

export type Check = { key: string; label: string; want: string; has: string; ok: boolean | null };
type Row = { item: ShopItem; verdict: string; checks: Check[] };
const FIRST = 6;

/** One card per model: the lowest-priced one that belongs in the list. */
const perModel = (rows: Row[], not: Row[] = []) => {
  const seen = new Set(not.map((r) => r.item.name));
  return rows.filter((r) => !seen.has(r.item.name) && seen.add(r.item.name));
};

type Upgrade = { size: number; price: number; label: string };
/** Can this model take a drive as big as the list asks for, by the maker's specs? */
const takesDrive = (item: ShopItem, min: number) => (possible(item).ssd as number[]).some((n) => n >= min);

function Card({ item, checks, drive }: Row & { drive?: number }) {
  const up = drive ? (upgradesFor(item).ssd as Upgrade[]).find((u) => u.size >= drive) : undefined;
  const img = photo(item), g = grade(item.condition);
  return (
    <article className="sl-card">
      <Link href={productHref(item)} prefetch={false} className={img.float ? "pic" : "pic flat"} tabIndex={-1} aria-hidden="true">
        {img.src.startsWith("/") ? <Image src={img.src} alt="" width={480} height={360} sizes="(max-width:760px) 90vw, 360px" />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={img.src} alt="" loading="lazy" />}
      </Link>
      <h3><Link href={productHref(item)} prefetch={false}>{item.name}</Link></h3>
      <p className="sl-grade"><span className={`tg-chip ${g.tone}`}>{g.label}</span></p>
      <ul className="sl-checks">
        {checks.filter((c) => c.key !== "system").map((c) => (
          <li key={c.key} className={c.ok ? "y" : c.ok === null ? "q" : "n"}>
            <i aria-hidden="true">{c.ok ? "✓" : c.ok === null ? "?" : "✕"}</i>
            <span><b>{c.label}</b> {c.has}<span className="sr-only">{c.ok ? " (fits the list)" : c.ok === null ? " (to confirm)" : ` (the list asks for ${c.want})`}</span></span>
          </li>
        ))}
      </ul>
      {up && <p className="sl-up">Add a {up.label} on its page for {money(up.price)}.</p>}
      <div className="row"><b>{money(item.price)}</b><Link href={productHref(item)} prefetch={false} aria-label={`See ${item.name}`}>See it</Link></div>
    </article>
  );
}

export default function ProgramFits({ need, level = 2 }: { need: { storage?: number }; level?: 2 | 3 }) {
  const { items } = useLiveShop();
  const [more, setMore] = useState(false);
  const r = rankFits(items, need) as { meets: Row[]; ask: Row[]; drive: Row[] };
  const meets = perModel(r.meets), ask = perModel(r.ask, r.meets).slice(0, 3), drive = perModel(r.drive.filter((x) => takesDrive(x.item, need.storage ?? 0)), [...r.meets, ...r.ask]).slice(0, 3);
  const H = level === 2 ? "h2" : "h3";
  return (
    <>
      <H className="sl-h">{meets.length ? "These fit the list today" : "Nothing we have today fits the whole list"}</H>
      {meets.length > 0
        ? <p className="sl-sub">In stock in Toronto, lowest price first. Each tick is something on the school’s list.</p>
        : <p className="sl-sub">We’d rather tell you that than sell you the wrong one. <Link href="/request?kind=laptop">Tell us your program</Link> and we’ll look for a laptop that fits.</p>}
      {meets.length > 0 && <div className="sl-grid">{(more ? meets : meets.slice(0, FIRST)).map((x) => <Card key={x.item.id} {...x} />)}</div>}
      {meets.length > FIRST && !more && <button type="button" className="tg-btn ghost sl-more" onClick={() => setMore(true)}>Show more that fit</button>}
      {ask.length > 0 && (<>
        <H className="sl-h">Close, with something to check</H>
        <p className="sl-sub">A “?” means the listing doesn’t settle it, or you’d need a small adapter. Call or text <a href="tel:+14372376895">(437) 237-6895</a> and we’ll check that laptop for you.</p>
        <div className="sl-grid">{ask.map((x) => <Card key={x.item.id} {...x} />)}</div>
      </>)}
      {drive.length > 0 && (<>
        <H className="sl-h">Only the drive is too small</H>
        <p className="sl-sub">Everything else fits, and these models can take a bigger drive. Pick it on the laptop’s page and we’ll fit it before it goes out. If you don’t see the size there, <Link href="/contact">ask us</Link>.</p>
        <div className="sl-grid">{drive.map((x) => <Card key={x.item.id} {...x} drive={need.storage} />)}</div>
      </>)}
    </>
  );
}
