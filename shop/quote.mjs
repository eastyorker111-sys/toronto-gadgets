// Instant quotes (/quote). One source for the page's live preview and the Worker that writes the PDF
// (worker/quote.ts), so the numbers a buyer sees are the numbers on the document.
//
// Other pages link here with an address, no import needed:
//   /quote?type=nonprofit&qty=10&items=TG-027:5,TG-034:5&org=My+Organization
import { shippingFee } from './shipping.mjs';
import { taxFor, taxCents } from './tax.mjs';
import { PROVINCES } from './customer.mjs';

/** who: label of the name box. ref: label of the optional second box.
 * @type {Record<string, {label: string, who: string, ref: string, newOnly?: boolean}>} */
export const TYPES = {
  office: { label: 'Office or business', who: 'Business name', ref: 'PO or reference' },
  nonprofit: { label: 'Non-profit or charity', who: 'Organization name', ref: 'Grant or project' },
  university: { label: 'School or university', who: 'School and department', ref: 'Course, cost centre or reference' },
  student: { label: 'Student funding', who: 'Student name', ref: 'School', newOnly: true },
};
// Ontario's student disability funding does not cover second-hand equipment (BSWD / CSG-DSE form 2026-27),
// so student quotes offer only items sold as New. These Precision 5570s are listed New but at least one
// may be open box, so they stay out until that is settled.
const NEW_IN_DOUBT = ['TG-020', 'TG-022', 'TG-023'];
export const allowedFor = (type, item) => !TYPES[type]?.newOnly || (item.condition === 'New' && !NEW_IN_DOUBT.includes(item.sku));
export const MAX_QTY = 500, MAX_LINES = 20;
/** Prices on a quote are good for this many days, while the computers are in stock. */
export const VALID_DAYS = 30;
// Bulk prices: empty until the owner sets them, so every quote uses the normal website price.
// To switch on, add steps such as { from: 10, percent: 5 } (10 or more computers, 5% off them).
/** @type {{from:number, percent:number}[]} */
export const BULK_STEPS = [];

const COMPUTERS = ['Business laptops', 'Laptops', 'Workstations', 'Mobile workstations', '2-in-1 & tablets', 'Desktops'];
export const isComputerCat = (category) => COMPUTERS.includes(category);
export const clampQty = (v, fallback = 1) => { const n = Math.floor(Number(v)); return n >= 1 ? Math.min(n, MAX_QTY) : fallback; };

/** Reads the address. Anything missing or wrong falls back quietly. */
export function readQuoteAddress(search) {
  const q = new URLSearchParams(search);
  const type = (q.get('type') || '').toLowerCase();
  const items = new Map();
  for (const part of (q.get('items') || '').split(',')) {
    const [sku, n] = part.split(':');
    const key = sku.trim().toUpperCase();
    if (/^[A-Z0-9-]{2,30}$/.test(key) && items.size < MAX_LINES) items.set(key, clampQty(n, clampQty(q.get('qty'))));
  }
  return {
    type: Object.hasOwn(TYPES, type) ? type : 'office',
    qty: clampQty(q.get('qty')),
    items: [...items].map(([sku, qty]) => ({ sku, qty })),
    org: (q.get('org') || '').replace(/\s+/g, ' ').trim().slice(0, 100),
  };
}

export function bulkPercent(computers, steps = BULK_STEPS) {
  return steps.reduce((best, s) => (computers >= s.from && s.percent > best ? s.percent : best), 0);
}

/**
 * Works out a quote. wanted: [{ sku, qty }]; items: the shop's products; province: '' for pickup.
 * firm = every unit is in stock now. Otherwise the document is called an estimate.
 */
export function buildQuote(wanted, items, province = '', steps = BULK_STEPS) {
  const bySku = new Map(items.map((i) => [i.sku, i]));
  const missing = [], lines = [];
  for (const w of wanted.slice(0, MAX_LINES)) {
    const item = bySku.get(w.sku);
    if (!item) { missing.push(w.sku); continue; }
    const qty = clampQty(w.qty), inStock = Math.min(qty, Math.max(0, item.stock || 0));
    lines.push({ sku: item.sku, name: item.name, specs: item.specs, condition: item.condition, category: item.category, price: item.price, qty, inStock, toFind: qty - inStock, total: item.price * qty });
  }
  const goods = lines.reduce((s, l) => s + l.total, 0);
  const pcs = lines.filter((l) => isComputerCat(l.category));
  const percent = bulkPercent(pcs.reduce((s, l) => s + l.qty, 0), steps);
  const discount = Math.round((pcs.reduce((s, l) => s + l.total, 0) * percent) / 100);
  const ship = PROVINCES.includes(province);
  const shipping = ship && lines.length ? shippingFee(lines.map((l) => ({ category: l.category, quantity: l.qty })), province) : 0;
  const tax = taxFor(ship ? 'ship' : 'pickup', province);
  const beforeTax = goods - discount + shipping;
  const taxAmount = taxCents(beforeTax, tax.rate);
  return {
    lines, missing, goods, percent, discount, shipping, delivery: ship ? `Canada Post, tracked (${province})` : 'Pickup in East York, Toronto',
    beforeTax, taxLabel: tax.label, tax: taxAmount, total: beforeTax + taxAmount,
    units: lines.reduce((s, l) => s + l.qty, 0), toFind: lines.reduce((s, l) => s + l.toFind, 0),
    firm: lines.every((l) => l.toFind === 0),
  };
}

/** Up to `count` computers that are in stock, lowest price first, within a price per computer (cents). */
export function fillFromStock(items, count, max = 0, newOnly = false) {
  const out = [];
  let left = count;
  const ram = (i) => Number(/(\d+) GB RAM/.exec((i.specs || []).join(' '))?.[1] || 0);
  const fits = items.filter((i) => isComputerCat(i.category) && i.category !== 'Desktops' && i.stock > 0 && ram(i) >= 16
    && (!max || i.price <= max) && (!newOnly || i.condition === 'New')).sort((a, b) => a.price - b.price);
  for (const i of fits) {
    if (!left || out.length >= MAX_LINES) break;
    const qty = Math.min(left, i.stock);
    out.push({ sku: i.sku, qty }); left -= qty;
  }
  return out;
}

/** "Tested & used, Grade A (Excellent)" */
export function conditionText(condition) {
  const m = /^Tested & used.*\((\w+)\)/.exec(condition || '');
  const letter = { Excellent: 'A', Good: 'B', Fair: 'C' }[m?.[1]];
  return letter ? `Tested & used, Grade ${letter} (${m[1]})` : condition || '';
}
/** What we say about stock, per line. */
export const stockText = (l) => (l.toFind ? (l.inStock ? `${l.inStock} in stock now, ${l.toFind} to find` : `${l.toFind} to find`) : 'In stock now');
export const dollars = (cents) => `$${(cents / 100).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** The PDF uses a built-in font with English and French letters only. */
export const printable = (s) => /^[\u0020-\u007e\u00a0-\u00ff\u0152\u0153\u0178\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac]*$/.test(s);
