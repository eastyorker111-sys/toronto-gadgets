// Discount codes for the website cart. Nabil makes a code in Square (Items > Discounts): the
// discount's NAME is the code (e.g. "SAM25"), its amount or percent is what it takes off.
// Every code works ONCE: after a paid order uses it, the Worker marks it used (D1) and refuses it.
// Shared by the cart page and the Worker, so the cart shows exactly what Square will charge.

/** A code must be on an order of at least this much (items only, before shipping and HST), in cents. */
export const MIN_ORDER = 10000;

/** "sam 25", "Sam-25" and "SAM25" are the same code. */
export const normCode = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 30);

/** How much a code takes off an order whose items cost `subtotal` cents. */
export function discountCents(code, subtotal) {
  if (!code || subtotal < MIN_ORDER) return 0;
  const off = code.kind === 'percent' ? Math.round(subtotal * code.value / 100) : code.value;
  return Math.max(0, Math.min(off, subtotal));
}

/** Short label for the code: "$25 off" or "10% off". */
export function codeLabel(code) {
  if (code.kind === 'percent') return `${code.value}% off`;
  return `$${(code.value / 100).toFixed(code.value % 100 ? 2 : 0)} off`;
}
