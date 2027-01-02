// Store links for groups (a company's staff, an association's members). A group is a tagged link of kind "group"
// (see shop/refs.mjs). This file holds only what a group can add on top: the member benefit.
// Every group starts with free delivery in Ontario and Quebec (owner, January 1, 2027). The owner can change it per
// group on /partners/count. /groups promises the starting extra, so change the words there if this changes.
import { zoneOf } from './shipping.mjs';
import { counts } from './refs.mjs';

export const BENEFITS = {
  none: { label: 'No benefit', line: '', fr: '', zh: ['', ''] },
  'free-near': { label: 'Free delivery in Ontario and Quebec', line: 'Free Canada Post delivery in Ontario and Quebec.', fr: 'Livraison gratuite par Postes Canada en Ontario et au Québec.', zh: ['安大略省和魁北克省免费送货（加拿大邮政）。', '安大略省及魁北克省免費送貨（加拿大郵政）。'] },
  'free-ship': { label: 'Free delivery across Canada', line: 'Free Canada Post delivery across Canada.', fr: 'Livraison gratuite par Postes Canada partout au Canada.', zh: ['全加拿大免费送货（加拿大邮政）。', '全加拿大免費送貨（加拿大郵政）。'] },
};
export const GROUP_START = 'free-near';
export const readBenefit = (v) => (typeof v === 'string' && Object.hasOwn(BENEFITS, v) ? v : 'none');

/** The delivery charge after the group's benefit. Used by the cart (shown) and the Worker (charged). */
export function groupFee(benefit, fee, province) {
  const b = readBenefit(benefit);
  if (b === 'free-ship') return 0;
  return b === 'free-near' && zoneOf(province) === 'near' ? 0 : fee;
}

/** The report a group may ask for, as text to paste in an email: totals by month, nothing about any buyer. */
export function groupReport(name, sales) {
  const months = new Map();
  const add = (t, s) => ({ orders: t.orders + 1, cents: t.cents + s.items });
  let all = { orders: 0, cents: 0 };
  for (const s of sales.filter(counts)) {
    const [{ value: y }, , { value: m }] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit' }).formatToParts(new Date(s.sold_at));
    months.set(`${y}-${m}`, add(months.get(`${y}-${m}`) || { orders: 0, cents: 0 }, s));
    all = add(all, s);
  }
  const line = (label, t) => `${label}: ${t.orders} ${t.orders === 1 ? 'order' : 'orders'}, $${(t.cents / 100).toFixed(2)}`;
  return [`Toronto Gadgets, orders through the ${name} link`, 'Items before tax and delivery. Refunded orders are left out.', '', ...[...months].sort().map(([m, t]) => line(m, t)), line('Total', all)].join('\n');
}
