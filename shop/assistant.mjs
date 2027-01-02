// What our app inside ChatGPT can answer, worked out from the live shop (worker/mcp.ts serves it).
// Everything here only reads the public catalogue: no orders, no shopper details.
import { SITE, brandOf, conditionWords, googleCondition } from "./google.mjs";
import { fitScores, isComputer, isLaptop, readSpecs } from "./specs.mjs";
import { level } from "./requirements.mjs";
import { PROGRAMS, programBySlug } from "./software.mjs";
import { CARRIER, TRANSIT, ZONES, shippingFee, zoneOf } from "./shipping.mjs";

export const REF = "chatgpt"; // the tagged link (shop/refs.mjs) that shows which orders came from the app
export const MAX_CARDS = 8;
export const KINDS = {
  laptop: isLaptop, // includes workstations and 2-in-1s
  workstation: (i) => i.category === "Workstations",
  "2-in-1": (i) => i.category === "2-in-1 & tablets",
  desktop: (i) => i.category === "Desktops",
  phone: (i) => i.category === "Phones",
  accessory: (i) => !isComputer(i) && i.category !== "Phones",
};
export const USES = { school: "school", office: "office", photo_video: "creative", design_cad: "design", travel: "carry" };
export const SORTS = ["best_match", "price_low", "price_high"];
export const PROVINCES = Object.values(ZONES).flatMap((z) => z.provinces).sort();
export const PROGRAM_SLUGS = PROGRAMS.map((p) => p.slug);

const small = (path) => `${SITE}/_img${path.replace(/\.[a-z]+$/i, "")}-384.webp`;
/** A light copy of the photo: our resized ones, or Square's own. */
function photo(item) {
  if (item.float) return small(item.float);
  if (item.image?.startsWith("/")) return small(item.image);
  return item.image || "";
}
const dollars = (cents) => cents / 100;

/** One product as ChatGPT and the cards get it. */
export function card(item, why = "") {
  return {
    id: item.slug,
    name: item.name,
    price: dollars(item.price),
    currency: item.currency || "CAD",
    condition: conditionWords(item.condition) || "Ask us",
    is_new: googleCondition(item.condition) === "new",
    specs: item.specs,
    in_stock: item.stock > 0,
    image: photo(item),
    photo_note: item.photoNote || "",
    why,
    url: `${SITE}/shop/${item.slug}?ref=${REF}`,
  };
}

const plain = (s) => String(s).toLowerCase().replace(/[″"]/g, " inch ").replace(/[^a-z0-9.]+/g, " ").trim();
// Words that say nothing about which product it is. "used" and "new" are handled by the condition filter.
const SKIP = new Set("a an the for and or with in on of to my me i is are under over below around cheap best good used new second hand refurbished buy find need want show laptop laptops computer computers notebook notebooks pc toronto canada gadgets inch school student students college university work office home business".split(" "));
// A budget typed as words ("under $700") is a price, not part of a model name.
const BUDGET = /\b(?:under|below|less than|up to|max(?:imum)?)\s*\$?\s*(\d[\d,]*)(?!\s*(?:gb|tb|inch|["″]))\b/i;
// "16gb" and "16 gb" are the same thing, and a lone unit means nothing.
const words = (q) => plain(q.replace(BUDGET, " ")).replace(/(\d+) (gb|tb)\b/g, "$1$2").split(" ").filter((w) => w && w !== "." && !SKIP.has(w));
const haystack = (i) => ` ${plain([i.name, i.category, i.condition, i.specs.join(" "), i.blurb].join(" ")).replace(/(\d+) (gb|tb)\b/g, "$1$2")} `;
const hit = (hay, w) => hay.includes(` ${w}`) || (w.length > 4 && w.endsWith("s") && hay.includes(` ${w.slice(0, -1)}`));

const num = (v) => (v === undefined || v === null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const within = (n, low, high) => Math.max(low, Math.min(high, Math.round(n)));

/** Products that fit, best first. Nothing that fits: `exact` is false and the closest ones in stock come back,
 * so the answer can say so instead of passing them off as a match. */
export function searchProducts(items, a = {}) {
  const typed = String(a.query || "").slice(0, 200);
  const min = num(a.min_price), max = num(a.max_price) ?? num(BUDGET.exec(typed)?.[1].replace(/,/g, "")), ram = num(a.min_memory_gb), disk = num(a.min_storage_gb);
  const inches = [num(a.min_screen_inches), num(a.max_screen_inches)];
  const q = words(typed);
  const kind = KINDS[a.kind] || (/\b(laptops?|notebooks?)\b/i.test(typed) ? KINDS.laptop : null);
  const use = USES[a.use];
  const needsComputer = use || ram || disk || inches[0] || inches[1] || a.touch_screen === true;
  const limit = within(num(a.limit) ?? 6, 1, MAX_CARDS);

  const rows = items.filter((i) => i.stock > 0 && i.price > 0 && (!kind || kind(i)) && (!needsComputer || isComputer(i))).map((item) => {
    const hay = haystack(item), s = readSpecs(item), name = ` ${plain(item.name)} `;
    return { item, s, hits: q.filter((w) => hit(hay, w)).length, inName: q.filter((w) => hit(name, w)).length, fit: use ? fitScores(item)[use] : null };
  });
  const tests = [
    (r) => r.hits === q.length,
    (r) => (min === null || dollars(r.item.price) >= min) && (max === null || dollars(r.item.price) <= max),
    (r) => !ram || (r.s.ram !== null && r.s.ram >= ram),
    (r) => !disk || (r.s.storage !== null && r.s.storage >= disk),
    (r) => (!inches[0] || (r.s.screen !== null && r.s.screen >= inches[0])) && (!inches[1] || (r.s.screen !== null && r.s.screen <= inches[1])),
    (r) => a.touch_screen !== true || r.s.touch === true,
    (r) => a.condition !== "new" && a.condition !== "used" ? true : googleCondition(r.item.condition) === a.condition,
    // "Travel" needs a known, small screen; the other uses leave out only what clearly can't do it.
    (r) => !use || (r.fit !== null && r.fit >= 60),
  ];
  const fits = rows.filter((r) => tests.every((t) => t(r)));
  const exact = fits.length > 0;
  const passed = (r) => tests.filter((t) => t(r)).length;
  // Closest: the most rules met, and the name has a telling word that was typed. "Pro" alone is not one,
  // or a Surface Pro would be offered as the nearest thing to a MacBook Pro.
  const telling = q.filter((w) => w.length > 3 || /\d/.test(w));
  const pool = exact ? fits : rows.filter((r) => !q.length || telling.some((w) => hit(` ${plain(r.item.name)} `, w)));
  const price = (x, y) => x.item.price - y.item.price;
  const best = (x, y) => (exact ? 0 : y.hits - x.hits || passed(y) - passed(x)) || y.inName - x.inName || (use ? value(y) - value(x) : 0) || price(x, y);
  const order = a.sort === "price_low" ? price : a.sort === "price_high" ? (x, y) => price(y, x) : best;
  pool.sort(exact ? order : best);
  // General questions get a choice of models first, then the other units of the same model.
  if (!q.length && (!a.sort || a.sort === "best_match")) {
    const seen = new Map();
    const turn = new Map(pool.map((r) => { const n = seen.get(r.item.name) || 0; seen.set(r.item.name, n + 1); return [r, n]; }));
    pool.sort((x, y) => Math.min(turn.get(x), 1) - Math.min(turn.get(y), 1));
  }
  return { exact, total: exact ? fits.length : 0, products: pool.slice(0, limit).map((r) => card(r.item)) };
}
/** Fit for the job against its price, so a $4,300 workstation isn't the first answer for school. */
const value = (r) => r.fit - r.item.price / 5000;

/** One product in full, with delivery to a province when asked. Null when there is no such product. */
export function productDetails(items, { id, province } = {}) {
  const slug = String(id || "").trim().toLowerCase().replace(/^https?:\/\/[^/]+/, "").replace(/^\/?shop\//, "").replace(/[/?#].*$/, "");
  const item = items.find((i) => i.slug === slug || i.sku?.toLowerCase() === slug);
  if (!item) return null;
  const s = isComputer(item) ? readSpecs(item) : null;
  const p = String(province || "").trim().toUpperCase();
  const zone = PROVINCES.includes(p) ? zoneOf(p) : null;
  return {
    ...card(item),
    brand: brandOf(item.name),
    about: item.blurb || "",
    quantity_available: item.stock,
    processor: s?.cpuLabel || "",
    graphics: s?.graphics || "",
    pickup: "Free pickup in Toronto",
    delivery: zone
      ? { province: p, price: dollars(shippingFee([{ category: item.category, quantity: 1 }], p)), business_days: TRANSIT[zone].join(" to "), carrier: CARRIER }
      : null,
    warranty: "15-day Toronto Gadgets warranty: repair, replacement or refund for a major defect",
    tax_note: "Price is in Canadian dollars, before tax and delivery",
  };
}

const LEVELS = {
  recommended: "Meets the recommended level",
  minimum: "Meets the minimum level",
  near: "Close, but not confirmed on every point. Ask us first",
};
/** Computers in stock that meet a program's published requirements, best level first, then cheapest. */
export function computersForSoftware(items, a = {}) {
  const p = programBySlug(a.program);
  if (!p) return null;
  const max = num(a.max_price), rank = Object.keys(LEVELS);
  const all = items
    // The makers' lists we keep are the Windows ones.
    .filter((i) => i.stock > 0 && (a.laptops_only === false ? isComputer(i) : isLaptop(i)) && !/^apple/i.test(i.name))
    .map((item) => ({ item, ...level(item, p) }))
    .filter((r) => LEVELS[r.level])
    .sort((x, y) => rank.indexOf(x.level) - rank.indexOf(y.level) || x.item.price - y.item.price);
  const inBudget = all.filter((r) => max === null || dollars(r.item.price) <= max);
  // Nothing in the budget runs it: show the cheapest ones that do, and say they cost more.
  const over = !inBudget.length && all.length > 0;
  const rows = over ? all.filter((r) => r.level !== "near").sort((x, y) => x.item.price - y.item.price) : inBudget;
  const sure = over ? 0 : rows.filter((r) => r.level !== "near").length;
  return {
    exact: sure > 0,
    total: sure,
    program: p.version,
    advice: [p.quick, p.extra].filter(Boolean).join(" "),
    requirements: p.table.map(([what, low, high]) => ({ what, [p.tiers[0]]: low, [p.tiers[1]]: high })).map((r) => Object.entries(r).map(([k, v]) => (k === "what" ? v : `${k}: ${v}`)).join(" | ")),
    source: p.source.url,
    source_checked: p.checked,
    products: rows.slice(0, within(num(a.limit) ?? 6, 1, MAX_CARDS)).map((r) => card(r.item, over ? `${LEVELS[r.level]}, but over your budget` : LEVELS[r.level])),
  };
}
