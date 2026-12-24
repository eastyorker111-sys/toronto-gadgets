// The home page's "I need…" sentence and its two small games. Everything shown comes from the live
// catalogue: only items in stock, with their real prices and specs.
import { fitScores, isComputer, isLaptop, readSpecs } from "./specs.mjs";

const onShelf = (i) => i.stock > 0 && i.price > 0 && (i.float || i.localImage || i.image);
/** Items whose cut-out photo isn't good enough to be the star of the page. */
const POOR_CUTOUT = new Set(["TG-060", "TG-079", "TG-088", "TG-089"]);
/** One of each model, keeping the order given. */
const oneEach = (items) => { const seen = new Set(); return items.filter((i) => !seen.has(i.name) && seen.add(i.name)); };

/* ---------- "I need…" ---------- */
export const NEEDS = {
  laptop: { label: "a laptop", is: isLaptop, dept: "computers" },
  tablet: { label: "a 2-in-1", is: (i) => i.category === "2-in-1 & tablets", dept: "computers" },
  audio: { label: "headphones", is: (i) => i.category === "Audio", dept: "audio" },
  speaker: { label: "a speaker", is: (i) => i.category === "Speakers", dept: "audio" },
  watch: { label: "a smartwatch", is: (i) => i.category === "Wearables", dept: "phones" },
  keys: { label: "a keyboard or mouse", is: (i) => i.category === "Keyboards & mice", dept: "accessories" },
  charger: { label: "a charger", is: (i) => i.category === "Charging & power", dept: "accessories" },
  repair: { label: "a repair" },
  team: { label: "tech for my team" },
  other: { label: "something else" },
};
export const USES = { school: "school", office: "the office", design: "design and 3D", travel: "travel" };
export const budgetsFor = (need) => (["laptop", "tablet"].includes(need) ? [700, 1000, 1500, 5000] : NEEDS[need].is ? [50, 80, 100, 150] : []);
const useScore = (use, f) => (use === "design" ? f.design : use === "office" ? f.office : use === "travel" ? (f.carry ?? 0) * 0.7 + f.office * 0.3 : f.school * 0.6 + f.office * 0.4);

/** Up to `n` different models in stock under the budget (in dollars), best for the job first. */
export function answerNeed(items, { need, use, under }, n = 4) {
  const { is } = NEEDS[need];
  if (!is) return [];
  const fits = items.filter((i) => onShelf(i) && is(i) && i.price < under * 100);
  const laptops = ["laptop", "tablet"].includes(need);
  fits.sort((a, b) => (laptops ? useScore(use, fitScores(b)) - useScore(use, fitScores(a)) || a.price - b.price : b.price - a.price));
  return oneEach(fits).slice(0, n);
}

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
  const computers = pool.filter((i) => isComputer(i) && i.price <= 300000), rest = pool.filter((i) => !isComputer(i));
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

/* ---------- This or that ---------- */
const spec = (i) => ({ ...readSpecs(i), fit: fitScores(i) });
export const DUELS = [
  { key: "size", ask: "On the couch or on a desk?", a: { v: "light", label: "Light to carry", is: (i, s) => s.screen && s.screen <= 14.2 && i.category !== "Workstations" }, b: { v: "big", label: "Big screen", is: (i, s) => s.screen >= 15 } },
  { key: "style", ask: "How do you like to use it?", a: { v: "touch", label: "Touch and fold", is: (i) => i.category === "2-in-1 & tablets" }, b: { v: "classic", label: "Classic laptop", is: (i) => i.category !== "2-in-1 & tablets" } },
  { key: "job", ask: "What’s a normal day?", a: { v: "daily", label: "Work, school, videos", is: (i) => i.category !== "Workstations" }, b: { v: "heavy", label: "Design, 3D, big projects", is: (i, s) => s.fit.design >= 60 } },
  { key: "money", ask: "And your wallet says?", a: { v: "low", label: "Under $800", is: (i) => i.price < 80000 }, b: { v: "high", label: "The newer, the better", is: (i, s) => (s.speed ?? 0) >= 17 || /ultra/i.test(s.cpu) } },
];
/** Two pictures for each question, never the same model twice in the game. */
export function duelPictures(items) {
  const used = new Set();
  const pool = oneEach(items.filter((i) => onShelf(i) && i.float && isLaptop(i))).map((item) => ({ item, s: spec(item) }));
  const take = (side) => { const x = pool.find((p) => !used.has(p.item.name) && side.is(p.item, p.s)) || pool.find((p) => side.is(p.item, p.s)); if (x) used.add(x.item.name); return x?.item || null; };
  return DUELS.map((d) => [take(d.a), take(d.b)]);
}
/** The three laptops that agree with most of the picks. Each says which picks it agrees with. */
export function matchTaste(items, taste) {
  const weight = { money: 1.5, size: 1.2, job: 1.1, style: 1 };
  const scored = items.filter((i) => onShelf(i) && isLaptop(i)).map((item) => {
    const s = spec(item);
    const agrees = DUELS.map((d) => ({ d, side: [d.a, d.b].find((x) => x.v === taste[d.key]) })).filter(({ side }) => side?.is(item, s));
    return { item, why: agrees.map(({ side }) => side.label), score: agrees.reduce((n, { d }) => n + weight[d.key], 0) + useScore(taste.job === "heavy" ? "design" : "office", s.fit) / 200 };
  }).sort((a, b) => b.score - a.score || a.item.price - b.item.price);
  const seen = new Set();
  return scored.filter((x) => !seen.has(x.item.name) && seen.add(x.item.name)).slice(0, 3);
}
