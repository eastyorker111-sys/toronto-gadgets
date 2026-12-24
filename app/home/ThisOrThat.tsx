"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { photo, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import Tile from "./Tile";
// @ts-ignore plain JS module shared with the tests
import { DUELS, duelPictures, matchTaste } from "../../shop/play.mjs";

type Side = { v: string; label: string };
type Duel = { key: string; ask: string; a: Side; b: Side };
type Match = { item: ShopItem; why: string[] };
/** This or that: four taps on pictures, then the three laptops in stock that agree with the most taps. */
export default function ThisOrThat() {
  const { items } = useLiveShop();
  const [taste, setTaste] = useState<Record<string, string>>({});
  const at = Object.keys(taste).length;
  const duels = DUELS as Duel[], pics = duelPictures(items) as (ShopItem | null)[][];
  if (pics.some((pair) => pair.some((x) => !x))) return null;
  const d = duels[at];
  const back = () => setTaste(Object.fromEntries(Object.entries(taste).slice(0, -1)));
  const matches = d ? [] : (matchTaste(items, taste) as Match[]);
  return (
    <section className="shell tot" aria-labelledby="tot-h">
      <div className="gtop"><h2 id="tot-h">{d ? <>This <em>or that?</em></> : <>These are <em>you.</em></>}</h2>
        {at > 0 && <button type="button" className="tlink" onClick={d ? back : () => setTaste({})}>{d ? "Back" : "Play again"}</button>}</div>
      <p className="ask" role="status">{d ? d.ask : "In stock now, closest to what you tapped."}</p>
      {d ? (
        <div className="duel" key={d.key}>
          {[d.a, d.b].map((side, i) => (
            <button type="button" key={side.v} onClick={() => setTaste({ ...taste, [d.key]: side.v })}>
              <span className="im"><Image src={photo(pics[at][i]!).src} width={600} height={600} alt="" sizes="(max-width:760px) 45vw, 480px" /></span>
              <b>{side.label}</b>
            </button>
          ))}
        </div>
      ) : (
        <div className="need-row three">{matches.map(({ item, why }) => <Tile key={item.id} p={item} note={why.join(" · ")} />)}</div>
      )}
    </section>
  );
}
