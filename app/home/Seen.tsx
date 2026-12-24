"use client";
import { useEffect, useState } from "react";
import { useLiveShop } from "../lib/useLiveShop";
import { readSeen } from "../lib/seen";
import Tile from "./Tile";
/** "You were looking at": only for people who opened a product before, from this browser's own list. */
export default function Seen() {
  const { items } = useLiveShop();
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => setSlugs(readSeen()), []);
  const seen = slugs.map((s) => items.find((i) => i.slug === s)).filter((i) => !!i && i.stock > 0).slice(0, 4) as typeof items;
  if (!seen.length) return null;
  return (
    <section className="shell home-sec" aria-labelledby="seen-h">
      <div className="gtop"><h2 id="seen-h">You were <em>looking at</em></h2></div>
      <div className="need-row">{seen.map((p) => <Tile key={p.id} p={p} />)}</div>
    </section>
  );
}
