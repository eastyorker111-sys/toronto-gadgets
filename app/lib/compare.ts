"use client";
// Up to three computers picked for the side-by-side page, kept in the browser like the cart.
import { useSyncExternalStore } from "react";
export const MAX_COMPARE = 3;
const KEY = "tg-compare-v1";
const listeners = new Set<() => void>();
const empty: string[] = [];
let cache: string[] | null = null;
function read(): string[] {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    cache = Array.isArray(saved) ? saved.filter((x) => typeof x === "string").slice(0, MAX_COMPARE) : [];
  } catch { cache = []; }
  return cache;
}
export function setCompare(slugs: string[]) {
  cache = [...new Set(slugs)].slice(0, MAX_COMPARE);
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {}
  listeners.forEach((l) => l());
}
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) { cache = null; listeners.forEach((l) => l()); } });
/** Slugs of the picked computers. */
export function useCompare() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => empty);
}
export function toggleCompare(slug: string) {
  const now = read();
  setCompare(now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]);
}
