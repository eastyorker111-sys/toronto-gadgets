"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import { setCompare } from "../lib/compare";
import { money, photo, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module shared with the tests
import { QUESTIONS, findLaptops } from "../../shop/specs.mjs";

type Key = "for" | "spend" | "want";
type Question = { title: string; options: [string, string][] };
const Q = QUESTIONS as Record<Key, Question>;
const KEYS = Object.keys(Q) as Key[];
const START: Record<Key, string> = { for: "school", spend: "low", want: "light" };

export default function Finder() {
  const { items } = useLiveShop();
  const [answers, setAnswers] = useState(START);
  // Links like /find?for=design&spend=high open with those answers.
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setAnswers((a) => Object.fromEntries(KEYS.map((k) => [k, Q[k].options.some(([v]) => v === p.get(k)) ? p.get(k)! : a[k]])) as typeof START);
  }, []);
  const pick = (k: Key, v: string) => {
    const next = { ...answers, [k]: v };
    setAnswers(next);
    history.replaceState(null, "", `/find?${new URLSearchParams(next)}`);
  };
  const { picks, exact, lightDesign } = findLaptops(items, answers) as { picks: { label: string; item: ShopItem; why: string }[]; exact: boolean; lightDesign: boolean };
  const wanted = Q.want.options.find(([v]) => v === answers.want)![1].toLowerCase();
  // The top of the chosen price range goes along as the budget; "over $1,200" has no top.
  const cap = { low: 700, mid: 1200 }[answers.spend];
  const ask = `/request?kind=laptop${cap ? `&max=${cap}` : ""}`;
  return (
    <div className="shell find-page">
      <section className="find-panel">
        <h1>Find <em>your</em> laptop.</h1>
        <p className="lead">Three taps. We show what fits from what’s on our shelf today.</p>
        <p className="find-school">Buying for college or university? <Link href="/school-laptops">Pick your program</Link> instead.</p>
        <div className="qs">
          {KEYS.map((k) => (
            <fieldset key={k}>
              <legend>{Q[k].title}</legend>
              {Q[k].options.map(([v, label]) => (
                <label key={v}><input type="radio" name={k} value={v} checked={answers[k] === v} onChange={() => pick(k, v)} /><span>{label}</span></label>
              ))}
            </fieldset>
          ))}
        </div>
      </section>
      <p className="sr-only" role="status">{picks.length ? `Showing ${picks.map((p) => p.item.name).join(", ")}` : "Nothing fits today"}</p>
      <h2 className="sr-only">Our picks for you</h2>
      {!exact && picks.length > 0 && <p className="find-note">Nothing at this price is “{wanted}” today, so here’s the closest.</p>}
      {lightDesign && <p className="find-note">These are fine for light design. For CAD and 3D work, try a higher budget.</p>}
      {picks.length > 0 ? (
        <div className="picks">
          {picks.map(({ label, item, why }) => {
            const img = photo(item);
            return (
              <article key={item.id}>
                <span className="tg-chip pick">{label}</span>
                <Link href={productHref(item)} className={img.float ? "pic" : "pic flat"} tabIndex={-1} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {img.src.startsWith("/") ? <Image src={img.src} alt="" width={600} height={460} sizes="(max-width:760px) 90vw, 380px" priority /> : <img src={img.src} alt="" />}
                </Link>
                <h3><Link href={productHref(item)}>{item.name}</Link></h3>
                <p className="sp">{item.specs.slice(0, 4).join(" · ")}</p>
                <p className="why">{why}</p>
                <div className="row"><b>{money(item.price)}</b><Link href={productHref(item)} aria-label={`See ${item.name}`}>See it</Link></div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="find-note">Nothing fits that today. <Link href={ask}>Tell us what you need</Link> and we’ll look for one.</p>
      )}
      <div className="find-next">
        {picks.length > 1 && <Link className="tg-btn" href="/compare" onClick={() => setCompare(picks.map((p) => p.item.slug))}>Compare these side by side</Link>}
        <Link className="tg-btn ghost" href="/shop?dept=computers">See every computer</Link>
        <Link className="txt" href={ask}>Still not sure? Ask us <Icon name="arrow" size={16} /></Link>
      </div>
    </div>
  );
}
