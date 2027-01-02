// Memory and storage upgrades a buyer can add to a used computer. One source for the product page,
// the cart and the Worker (what Square charges), so all three always agree.
//
// An upgrade shows on the site only when BOTH are true:
//   1. the maker's specs say this model can take it (FITS below), and
//   2. Nabil has given its price (PRICES / GENERAL below). No price here = the choice stays off.
import { readSpecs, isComputer, sizeLabel } from './specs.mjs';

/** Prices by SKU, in cents: { 'TG-028': { ssd: { 1024: 15000 }, ram: { 64: ... } } }. Sizes are in GB.
 * Nabil 2026-12-28, for these four: "add 150 for 1 tb which doesn't have". */
export const PRICES = {
  'TG-028': { ssd: { 1024: 15000 } }, // ThinkPad X1 Yoga Gen 6
  'TG-038': { ssd: { 1024: 15000 } }, // ThinkPad T14 Gen 2 touch
  'TG-103': { ssd: { 1024: 15000 } }, // ThinkPad X13 Gen 5, Ultra 7
  'TG-115': { ssd: { 1024: 15000 } }, // Latitude 5420
};
/** Prices for every model that fits, when Nabil gives one: { ssd: { '256>1024': cents }, ram: { 'ddr4:16>32': cents } }.
 * Nabil 2027-01-02: "150 for 16gb ddr4 and 250 for 16gb ddr5", for adding 16 GB to make 32. */
export const GENERAL = { ssd: {}, ram: { 'ddr4:16>32': 15000, 'ddr5:16>32': 25000 } };

// What each model can take. Sources: Lenovo PSREF, Dell manuals, HP QuickSpecs, Microsoft and Apple
// support pages (see app/data/model-guides.ts) and Kingston's list for the older HPs.
// ram: 'soldered' = can't change. slots = all memory is on sticks. fixedPlusOne = part soldered plus one slot.
// 'unsure' = Lenovo sold versions that differ, so open the unit first; nothing is offered until then.
const soldered = { kind: 'soldered' };
const slots = (n, max, type) => ({ kind: 'slots', n, max, type }); // type: 'ddr4' or 'ddr5', which sets the price
const fixedPlusOne = { kind: 'fixedPlusOne' };
const unsure = { kind: 'unsure' };
export const FITS = [
  { match: /ThinkPad T14 Gen [23]\b/i, ram: fixedPlusOne, ssd: 2048 },
  { match: /ThinkPad T14 Gen 4\b/i, ram: unsure, ssd: 2048 },
  { match: /ThinkPad T14 Gen 5\b/i, ram: slots(2, 64, 'ddr5'), ssd: 2048 },
  { match: /ThinkPad T14s Gen 3\b/i, ram: soldered, ssd: 2048 },
  { match: /ThinkPad X13 Gen 5\b/i, ram: soldered, ssd: 2048 },
  { match: /ThinkPad X1 Yoga Gen 6\b/i, ram: soldered, ssd: 2048 },
  { match: /ThinkPad P1 Gen [234]\b/i, ram: slots(2, 64, 'ddr4'), ssd: 2048 },
  { match: /ThinkPad P1 Gen 5\b/i, ram: slots(2, 64, 'ddr5'), ssd: 2048 },
  { match: /ThinkPad P15 Gen 1\b/i, ram: slots(4, 128, 'ddr4'), ssd: 2048 },
  { match: /Latitude 5420\b/i, ram: slots(2, 64, 'ddr4'), ssd: 2048 },
  { match: /Latitude 7430\b/i, ram: soldered, ssd: 2048 },
  { match: /Precision (3580|5570)\b/i, ram: slots(2, 64, 'ddr5'), ssd: 2048 },
  { match: /EliteBook 830 G11\b/i, ram: soldered, ssd: 2048 },
  { match: /x360 830 G10\b/i, ram: soldered, ssd: 2048 },
  { match: /EliteBook 860 G9\b/i, ram: slots(2, 64, 'ddr5'), ssd: 2048 },
  { match: /EliteBook 850 G8\b/i, ram: slots(2, 64, 'ddr4'), ssd: 2048 },
  { match: /EliteBook 850 G6\b/i, ram: slots(2, 32, 'ddr4'), ssd: 2048 },
  { match: /ZBook Power G7\b/i, ram: slots(2, 64, 'ddr4'), ssd: 2048 },
  { match: /ZBook Power G9\b/i, ram: slots(2, 64, 'ddr5'), ssd: 2048 },
  { match: /ZBook Fury 15 G8\b/i, ram: slots(4, 128, 'ddr4'), ssd: 2048 },
  { match: /IdeaPad Gaming 3\b/i, ram: unsure, ssd: 1024 }, // Lenovo lists 16 GB max, so leave its memory alone
  { match: /Surface Laptop [34]\b/i, ram: soldered, ssd: 1024 },
  { match: /Surface Pro [89]\b/i, ram: soldered, ssd: 1024 },
  { match: /iMac 27-inch 5K \(2019\)/i, ram: slots(4, 64, 'ddr4'), ssd: null }, // memory door at the back; drive is behind the screen
];
export const fitOf = (item) => FITS.find((f) => f.match.test(item.name)) || null;

const SSD_SIZES = [512, 1024, 2048];
const RAM_SIZES = [32, 64, 128];
/** Every bigger size this computer can take by the maker's specs, priced or not. */
export function possible(item) {
  const fit = fitOf(item);
  // Sealed items stay sealed: opening one would make it "open box".
  if (!fit || !isComputer(item) || item.condition === 'New') return { ram: [], ssd: [] };
  const s = readSpecs(item);
  let ram = [];
  if (s.ram && fit.ram.kind === 'slots') ram = RAM_SIZES.filter((n) => n > s.ram && n <= fit.ram.max);
  // 32 GB here can only be 16 GB soldered + a 16 GB stick, so a 32 GB stick makes 48 GB.
  // At 16 GB the soldered part may be 8 or 16, so the unit has to be opened first.
  if (s.ram === 32 && fit.ram.kind === 'fixedPlusOne') ram = [48];
  const ssd = s.storage && fit.ssd ? SSD_SIZES.filter((n) => n > s.storage && n <= fit.ssd) : [];
  return { ram, ssd };
}

const priceOf = (item, kind, from, to) => {
  const cents = PRICES[item.sku]?.[kind]?.[to] ?? GENERAL[kind][`${kind === 'ram' ? `${fitOf(item)?.ram.type}:` : ''}${from}>${to}`];
  return Number.isInteger(cents) && cents > 0 ? cents : null;
};
const label = (kind, size) => (kind === 'ram' ? `${size} GB memory` : `${sizeLabel(size)} SSD`);

/** The upgrades on sale for this computer: { ram: [...], ssd: [...] } of { key, kind, size, from, label, price }. */
export function upgradesFor(item) {
  const s = readSpecs(item), can = possible(item);
  const list = (kind, from) => can[kind].map((size) => ({ key: `${kind}-${size}`, kind, size, from, label: label(kind, size), price: priceOf(item, kind, from, size) })).filter((u) => u.price !== null);
  return { ram: list('ram', s.ram), ssd: list('ssd', s.storage) };
}

/** Turns the keys saved in a cart into real upgrades at today's price. `missing` is true when a key is not
 * offered (any more), is unknown, or two sizes of the same part are asked for. */
export function pickUpgrades(item, keys) {
  const want = Array.isArray(keys) ? [...new Set(keys.slice(0, 10).map(String))] : [];
  if (!want.length) return { list: [], price: 0, missing: false };
  const offer = item ? upgradesFor(item) : { ram: [], ssd: [] };
  const list = [...offer.ram, ...offer.ssd].filter((u) => want.includes(u.key));
  const missing = list.length !== want.length || new Set(list.map((u) => u.kind)).size !== list.length;
  return { list: missing ? [] : list, price: missing ? 0 : list.reduce((n, u) => n + u.price, 0), missing };
}

/** What the order, the receipt and the order email call it. The Worker looks for this prefix. */
export const UPGRADE_PREFIX = 'Upgrade: ';
export const upgradeLineName = (item, u) => `${UPGRADE_PREFIX}${u.label} instead of ${u.kind === 'ram' ? `${u.from} GB` : sizeLabel(u.from)}, fitted in ${item.name} (${item.sku})`;
