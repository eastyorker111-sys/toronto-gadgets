"use client";
import Image from "next/image";
import Link from "next/link";
import { money, photo, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import { pick, useToday } from "../lib/daily";
import Tile from "./Tile";
/** The laptop at the top is the laptop of the day (shop/daily.mjs). If there is none: the first of these still in stock. */
const STAR = ["TG-049", "TG-025", "TG-104", "TG-108", "TG-016"];
/** "In stock now": the first eight of these still in stock. */
const PICKS = ["TG-027", "TG-105", "TG-064", "TG-070", "TG-030", "TG-035", "TG-063", "TG-087", "TG-028", "TG-039", "TG-076", "TG-005"];
const inStock = (items: ShopItem[], skus: string[]) => skus.map((s) => items.find((i) => i.sku === s && i.stock > 0)).filter((i) => !!i) as ShopItem[];

export function Star({ builtOn }: { builtOn: string }) {
  const { items } = useLiveShop();
  const today = pick(useToday(builtOn), items);
  const p = today || inStock(items, STAR)[0];
  if (!p) return null;
  return (
    <Link className="star" href={today ? "/laptop-of-the-day" : productHref(p)}>
      {today && <em>Laptop of the day</em>}
      <Image src={photo(p).src} width={900} height={760} alt="" priority sizes="(max-width:900px) 88vw, 600px" />
      <span><b>{p.name}</b><strong>{money(p.price)}</strong></span>
    </Link>
  );
}
export function Picks() {
  const list = inStock(useLiveShop().items, PICKS).slice(0, 8);
  return <div className="need-row">{list.map((p) => <Tile key={p.id} p={p} />)}</div>;
}
