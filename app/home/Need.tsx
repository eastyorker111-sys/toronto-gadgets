"use client";
import Link from "next/link";
import { useState } from "react";
import { useLiveShop } from "../lib/useLiveShop";
import type { ShopItem } from "../lib/shop";
import Tile from "./Tile";
import { CrackedPhone } from "../repairs/RepairArt";
// @ts-ignore plain JS module shared with the tests
import { NEEDS, USES, answerNeed, budgetsFor } from "../../shop/play.mjs";

const DEVICES: Record<string, string> = { phone: "my phone", laptop: "my laptop", mac: "my Mac", desktop: "my desktop" };
const dollars = (n: number) => `$${n.toLocaleString("en-CA")}`;
/** A word in the sentence that opens the phone's own picker. */
function Word({ id, label, value, options, onPick }: { id: string; label: string; value: string; options: [string, string][]; onPick: (v: string) => void }) {
  return (
    <label className="word">
      <span aria-hidden="true">{options.find(([v]) => v === value)?.[1]}</span>
      <select id={id} aria-label={label} value={value} onChange={(e) => onPick(e.target.value)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}
/** "I need a laptop for school under $700." The answer below is real stock. */
export default function Need() {
  const { items } = useLiveShop();
  const [need, setNeed] = useState("laptop");
  const [use, setUse] = useState("school");
  const [under, setUnder] = useState(700);
  const [device, setDevice] = useState("phone");
  const budgets: number[] = budgetsFor(need);
  const shop = budgets.length > 0, laptops = need === "laptop" || need === "tablet";
  const change = (v: string) => {
    const b: number[] = budgetsFor(v);
    setNeed(v);
    if (b.length && !b.includes(under)) setUnder(b[1]);
  };
  const got: ShopItem[] = shop ? answerNeed(items, { need, use, under }) : [];
  const spend = under <= 700 ? "low" : under <= 1000 ? "mid" : "high";
  const all = laptops ? `/find?for=${use}&spend=${spend}` : `/shop?dept=${(NEEDS as Record<string, { dept?: string }>)[need].dept}`;
  const other = need === "repair"
    ? { title: "Send a picture, get a price.", text: "You get a price before any work starts.", go: "Send a picture", href: "/repairs#quote" }
    : need === "team"
      ? { title: "Tell us how many and what for.", text: "Laptops, workstations, servers and networking, by quote.", go: "Get a business quote", href: "/contact#business" }
      : { title: "Tell us, and we look for it.", text: "Pick the processor, memory, year and budget that matter to you. We write back.", go: "Ask us to find it", href: "/request" };
  return (
    <div className="need-ask">
      <p className="sent">
        I need <Word id="need-what" label="What do you need?" value={need} options={Object.entries(NEEDS as Record<string, { label: string }>).map(([k, v]) => [k, v.label])} onPick={change} />
        {laptops && <> for <Word id="need-use" label="What is it for?" value={use} options={Object.entries(USES as Record<string, string>)} onPick={setUse} /></>}
        {shop && <> under <Word id="need-under" label="Your budget" value={String(under)} options={budgets.map((b) => [String(b), dollars(b)])} onPick={(v) => setUnder(Number(v))} /></>}
        {need === "repair" && <> for <Word id="need-device" label="Which device?" value={device} options={Object.entries(DEVICES)} onPick={setDevice} /></>}
        .
      </p>
      <p className="hint">Tap the underlined words. The shop answers.</p>
      <div className="ans" role="status"><span>{shop ? (got.length ? "In stock now" : "Nothing like that today") : "We can help"}</span>{shop && <Link href={got.length ? all : "/request"}>{got.length ? "See more like these" : "Ask us to find one"}</Link>}</div>
      {shop ? (
        <div className="need-row" key={`${need}${use}${under}`}>{got.map((p, i) => <Tile key={p.id} p={p} priority={i < 2} />)}</div>
      ) : (
        <div className="need-card">
          <div><h2>{other.title}</h2><p>{other.text}</p><Link className="tg-btn light" href={other.href}>{other.go}</Link></div>
          {need === "repair" && <CrackedPhone />}
        </div>
      )}
    </div>
  );
}
