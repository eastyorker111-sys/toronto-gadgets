// Free gift with a laptop: one setting drives the product page line, the cart, what Square is
// charged, and the offer tag file for Google (scripts/build-promotions.mjs).
// Nabil picked the charging cable on 2027-01-01 (Toronto). How to change or stop it: docs/offer-tags.md.

export const GIFT = {
  on: true,
  id: "GIFT_CABLE_2027_01", // Google's id for this offer. A new offer needs a new id.
  sku: "TG-095", // the gift, a product in Square
  title: "Free phone charging cable with this laptop", // the offer on Google, 60 characters or less. Must name the gift
  label: "phone charging cable", // the gift's short name on our own pages
  ask: "USB-C or Lightning: we’ll email you to ask which one you need.", // a choice the buyer has, or ""
  starts: "2027-01-04T00:00:00-05:00", // with the Toronto time zone
  ends: "2027-04-04T00:00:00-04:00", // at most 183 days later (Google's limit). To stop early, set it to now.
  categories: ["Business laptops", "Workstations", "2-in-1 & tablets"], // Square categories that get the gift
  minPrice: 0, // in cents: only items at this price or more
  keep: 2, // Google stops showing the tag when this few gifts are left; the cart still gives them
};

/** Is the offer running right now? */
export const giftRunning = (gift = GIFT, now = Date.now()) =>
  !!(gift.on && gift.sku && gift.label && now >= Date.parse(gift.starts) && now < Date.parse(gift.ends));

/** Does buying this product bring the gift? (The gift itself never does.) */
export const getsGift = (item, gift = GIFT) =>
  gift.categories.includes(item.category) && item.price >= gift.minPrice && item.sku !== gift.sku;

/**
 * The gift for this cart, or null. One per order.
 * `lines` are {variationId, quantity}; `items` is the live product list.
 * A customer who is also buying the gift item needs one more in stock than they pay for.
 */
export function giftFor(lines, items, gift = GIFT, now = Date.now()) {
  if (!giftRunning(gift, now)) return null;
  const find = (l) => items.find((i) => i.variationId === l.variationId);
  if (!lines.some((l) => l.quantity > 0 && find(l) && getsGift(find(l), gift))) return null;
  const item = items.find((i) => i.sku === gift.sku);
  const paid = lines.filter((l) => l.variationId === item?.variationId).reduce((n, l) => n + l.quantity, 0);
  return item && item.stock > paid ? item : null;
}

/** The gift to announce on a product page, or null. */
export const giftWith = (item, items, gift = GIFT, now = Date.now()) =>
  item.stock ? giftFor([{ variationId: item.variationId, quantity: 1 }], items, gift, now) : null;

/** Square order parts: the gift as a normal line (so its stock goes down) with its full price taken off. */
export const giftLine = (item) => ({
  catalog_object_id: item.variationId, quantity: "1", note: "Free gift", applied_discounts: [{ discount_uid: "gift" }],
});
export const GIFT_DISCOUNT = { uid: "gift", name: "Free gift", scope: "LINE_ITEM", type: "FIXED_PERCENTAGE", percentage: "100" };

/** Everything Google would refuse, in plain words. Empty when the offer is ready to send. */
export function giftProblems(gift, items) {
  const out = [];
  const from = Date.parse(gift.starts), to = Date.parse(gift.ends);
  if (!/^[A-Za-z0-9_-]{1,50}$/.test(gift.id)) out.push("id must be 1 to 50 letters, numbers, - or _");
  if (!gift.label) out.push("label is empty");
  if (!gift.title || gift.title.length > 60) out.push("title must be 1 to 60 characters");
  // Google refuses a title that doesn't say what the gift is ("Free gift with purchase").
  if (gift.label && !gift.title.toLowerCase().includes(gift.label.toLowerCase())) out.push("title must name the gift (the label)");
  if (!(to > from)) out.push("ends must be after starts");
  else if (to - from > 183 * 86400_000) out.push("the offer can run 183 days at most");
  if (!items.some((i) => i.sku === gift.sku)) out.push(`no product with SKU ${gift.sku || "(empty)"}`);
  if (!items.some((i) => getsGift(i, gift))) out.push("no product gets the gift");
  return out;
}

const SITE = "https://torontogadgets.com";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Google wants YYYY-MM-DDTHH:MM:SS+00:00, without milliseconds or "Z".
const stamp = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, "+00:00");

/**
 * Google Merchant Center promotions file, or "" when the offer is switched off.
 * `items` are the products in our Google product feed. The products are named here by id, so the
 * product feed itself needs no change. Google's rules: support.google.com/merchants/answer/2906014
 */
export function promotionsFeed(items, allItems = items, gift = GIFT, now = Date.now()) {
  if (!gift.on) return "";
  const problems = giftProblems(gift, allItems);
  if (problems.length) throw new Error(`offer tags: ${problems.join("; ")}`);
  const from = Date.parse(gift.starts);
  // Few gifts left: close the offer on Google, so nobody arrives for a gift we can't give.
  const low = allItems.find((i) => i.sku === gift.sku).stock <= gift.keep;
  const to = low ? Math.max(from + 60_000, Math.min(now, Date.parse(gift.ends))) : Date.parse(gift.ends);
  const ids = items.filter((i) => getsGift(i, gift)).map((i) => i.sku || i.id).slice(0, 1000);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>Toronto Gadgets offers</title>
  <link>${SITE}/shop</link>
  <description>Free gift offers from Toronto Gadgets.</description>
  <item>
    <g:promotion_id>${esc(gift.id)}</g:promotion_id>
    <g:product_applicability>specific_products</g:product_applicability>
${ids.map((id) => `    <g:item_id>${esc(id)}</g:item_id>`).join("\n")}
    <g:offer_type>no_code</g:offer_type>
    <g:long_title>${esc(gift.title)}</g:long_title>
    <g:promotion_effective_dates>${stamp(from)}/${stamp(to)}</g:promotion_effective_dates>
    <g:redemption_channel>online</g:redemption_channel>
    <g:promotion_destination>free_listings</g:promotion_destination>
    <g:coupon_value_type>free_gift</g:coupon_value_type>
    <g:free_gift_description>${esc(`Free ${gift.label}, one per order`.slice(0, 100))}</g:free_gift_description>
  </item>
</channel>
</rss>
`;
}
