// The home page's "Guess the price" game. Everything shown comes from the live
// catalogue: only items in stock, with their real prices and specs.
import { isComputer } from "./specs.mjs";

const onShelf = (i) => i.stock > 0 && i.price > 0 && (i.float || i.localImage || i.image);
/** Items whose cut-out photo isn't good enough to be the star of the page. */
const POOR_CUTOUT = new Set(["TG-060", "TG-079", "TG-088", "TG-089"]);
/** One of each model, keeping the order given. */
const oneEach = (items) => { const seen = new Set(); return items.filter((i) => !seen.has(i.name) && seen.add(i.name)); };

/* ---------- Guess the price ---------- */
export const ROUNDS = 5;
/** Toronto's date, e.g. "2026-12-24", so everyone gets the same five and new ones the next day. */
export const torontoDay = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
/** A repeatable shuffle: the same seed always gives the same order. */
function shuffle(list, seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const next = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  for (let i = 0; i < 8; i++) next();
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
/** Items to guess: a computer, something small, and so on. `vague` listings ("models vary") are left out. */
export function guessRound(items, seed) {
  const vague = (i) => [i.name, ...(i.specs || [])].some((s) => /vary|confirm|several models| or /i.test(s));
  const pool = oneEach(shuffle(items.filter((i) => onShelf(i) && i.float && !POOR_CUTOUT.has(i.sku) && !vague(i)).sort((a, b) => (a.id < b.id ? -1 : 1)), seed));
  const computers = pool.filter((i) => isComputer(i) && i.price <= 300000), rest = pool.filter((i) => !isComputer(i) && i.price <= 20000); // phones cost more than the small slider goes
  return [computers[0], rest[0], computers[1], rest[1], computers[2]].filter(Boolean);
}
/** Slider ends in dollars. The same for every computer and every small item, so they give nothing away. */
export const guessScale = (item) => (isComputer(item) ? { min: 200, max: 3200, step: 50, start: 1700 } : { min: 0, max: 200, step: 5, start: 100 });
/** What the shopper hears. `guess` in dollars. */
export function judge(item, guess) {
  const price = item.price / 100, off = guess - price, step = guessScale(item).step;
  const close = Math.abs(off) <= Math.max(step, price * 0.15);
  if (Math.abs(off) <= step) return { close: true, title: "Spot on.", off };
  if (close) return { close, title: "So close.", off };
  return { close, title: off > 0 ? "It’s less than you think." : "A little more than that.", off };
}
