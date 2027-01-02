// Sums behind /windows-10-cost: what an office pays Microsoft to keep Windows 10 patched, against the
// price of our Windows 11 laptops in stock. Tests: test/win10.test.mjs
import { MAX_LINES } from "./quote.mjs";
import { isLaptop, readSpecs } from "./specs.mjs";

/** Microsoft's price per PC for organizations, in US dollars. Year one is US$61 and "the price doubles
 * every consecutive year, for a maximum of three years". Years are cumulative: starting late means
 * paying for the earlier years too. https://learn.microsoft.com/en-us/windows/whats-new/extended-security-updates
 * End dates: https://learn.microsoft.com/en-us/lifecycle/faq/extended-security-updates */
export const ESU_YEARS = [
  { year: 1, usd: 61, ends: "October 13, 2026" },
  { year: 2, usd: 122, ends: "October 12, 2027" },
  { year: 3, usd: 244, ends: "October 10, 2028" },
];
/** Bank of Canada daily rate, 1 US dollar in Canadian dollars. Update the date with the rate. */
export const USD_CAD = { rate: 1.4434, date: "December 31, 2026" };
export const PRICES_CHECKED = "January 1, 2027";

export const MAX_PCS = 500;
export const cleanCount = (v) => Math.min(MAX_PCS, Math.max(1, Math.round(Number(v)) || 1));

/** US dollars per PC to stay covered to the end of `through` (2 or 3). */
export const esuPerPc = (through, paidYearOne) =>
  ESU_YEARS.filter((y) => y.year <= through && !(paidYearOne && y.year === 1)).reduce((sum, y) => sum + y.usd, 0);

// Listings that don't name the exact chip, but where every version of the model is on Microsoft's list.
const KNOWN = /ThinkPad (T14s?|X13|P1|P15s?|P15v|P16s?)\b|(EliteBook|ZBook|Elite x360).* G([6-9]|1\d)\b|Surface Pro ([6-9]|1\d)\b|Surface Laptop [2-9]\b/;
/** True only when the listing itself shows the laptop is new enough for Windows 11 (Intel 8th gen and up). */
export function runsWindows11(item) {
  if (!isLaptop(item) || /apple|macbook/i.test(item.name)) return false;
  const specs = (item.specs || []).join(" | ");
  return readSpecs(item).gen >= 8 || /Core Ultra|Windows 11|Ryzen \d (PRO )?[4-9]\d{3}/i.test(specs) || KNOWN.test(item.name);
}

/** The `count` lowest-priced laptops on the shelf with 16 GB of memory or more. `enough` is false when
 * the office needs more than we hold; the page then shows a starting price and no total. */
export function replacements(items, count) {
  const shelf = items.filter((i) => i.stock > 0 && i.price > 0 && runsWindows11(i) && readSpecs(i).ram >= 16).sort((a, b) => a.price - b.price || (a.sku < b.sku ? -1 : 1));
  const picks = [];
  let left = count, total = 0;
  for (const item of shelf) {
    if (!left) break;
    const qty = Math.min(left, item.stock);
    picks.push({ item, qty });
    total += qty * item.price;
    left -= qty;
  }
  return { enough: shelf.length > 0 && left === 0, from: shelf[0]?.price ?? null, total, picks };
}

/** Where the quote button goes. The quote page is its own project; until it exists the business form takes it. */
export function quoteHref(count, picks, hasQuotePage) {
  if (!hasQuotePage) return `/contact?${new URLSearchParams({ category: "laptops", item: `${count} Windows 11 laptop${count === 1 ? "" : "s"} to replace Windows 10 computers, 16 GB memory or more` })}#business`;
  // One quote holds MAX_LINES different items. Past that, send only the number and let the quote page fill it.
  const list = (picks.length > MAX_LINES ? [] : picks).filter((p) => p.item.sku).map((p) => `${p.item.sku}:${p.qty}`).join(",");
  return `/quote?type=office&qty=${count}${list ? `&items=${list}` : ""}`;
}
