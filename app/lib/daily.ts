"use client";
import { useEffect, useState } from "react";
import daily from "../data/daily.json";
import media from "../data/laptop-media.json";
import type { ShopItem } from "./shop";
// @ts-ignore plain JS module shared with the scripts and the Worker
import { addDays, pickFor, torontoDay } from "../../shop/daily.mjs";

export type LaptopMedia = { share: string; card?: string; video?: string; thumb?: string; seconds?: number };
export const laptopMedia = media as Record<string, LaptopMedia>;
export const plan = daily.days as Record<string, string>;
export const pick = (day: string, items: ShopItem[]) => pickFor(day, plan, items) as ShopItem | null;
/** The last few days before `day`, newest first, without repeats or today's laptop. */
export function earlier(day: string, items: ShopItem[], n = 4) {
  const today = pick(day, items);
  const list = Array.from({ length: 14 }, (_, k) => addDays(day, -1 - k) as string).filter((d) => d >= daily.start).map((d) => pick(d, items)).filter((i): i is ShopItem => !!i && i.sku !== today?.sku);
  return [...new Map(list.map((i) => [i.sku, i])).values()].slice(0, n);
}
/** Today in Toronto. Starts as the day the page was built, so the first paint matches the server. */
export function useToday(builtOn: string) {
  const [day, setDay] = useState(builtOn);
  useEffect(() => {
    const tick = () => setDay(torontoDay());
    tick();
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, []);
  return day;
}
