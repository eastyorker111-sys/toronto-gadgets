"use client";
// Swaps the build-time snapshot for live Square prices and stock once the page has loaded.
import { useEffect, useState } from "react";
import { shopItems, type ShopItem } from "./shop";
let pending: Promise<ShopItem[] | null> | null = null;
function fetchLive() {
  pending ??= fetch("/api/shop/catalog", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => (d?.items ? (d.items as ShopItem[]).map((i) => ({ ...i, localImage: shopItems.find((s) => s.id === i.id && s.imageId === i.imageId)?.localImage ?? null })) : null))
    .catch(() => null);
  return pending;
}
export function useLiveShop(): { items: ShopItem[]; live: boolean } {
  const [state, setState] = useState({ items: shopItems, live: false });
  useEffect(() => { let on = true; fetchLive().then((items) => on && items && setState({ items, live: true })); return () => { on = false; }; }, []);
  return state;
}
