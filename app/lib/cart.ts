"use client";
// Cart kept in the browser (localStorage). Checkout re-checks every price and stock level with Square.
import { useSyncExternalStore } from "react";
export type CartLine = { variationId: string; id: string; slug: string; name: string; price: number; condition: string; image: string; quantity: number; upgrades?: string[] };
const KEY = "tg-cart-v1";
const listeners = new Set<() => void>();
let cache: CartLine[] | null = null;
const empty: CartLine[] = [];
function read(): CartLine[] {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { cache = []; }
  return cache!;
}
function write(lines: CartLine[]) {
  cache = lines;
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  listeners.forEach((l) => l());
}
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) { cache = null; listeners.forEach((l) => l()); } });
export function useCart() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => empty);
}
export function addToCart(line: Omit<CartLine, "quantity">, quantity = 1, max = 5) {
  const lines = read().slice();
  const i = lines.findIndex((l) => l.variationId === line.variationId);
  if (i >= 0) lines[i] = { ...lines[i], ...line, quantity: Math.min(max, lines[i].quantity + quantity) };
  else lines.push({ ...line, quantity: Math.min(max, quantity) });
  write(lines);
}
export function setQuantity(variationId: string, quantity: number) {
  write(read().map((l) => (l.variationId === variationId ? { ...l, quantity } : l)).filter((l) => l.quantity > 0));
}
export const removeLine = (variationId: string) => setQuantity(variationId, 0);
export const clearCart = () => write([]);
/** Puts a computer in the cart back to the memory and storage it comes with. */
export const clearUpgrades = (variationId: string) => write(read().map((l) => (l.variationId === variationId ? { ...l, upgrades: [] } : l)));
