// Turns shop products into OpenAI's product feed format, so ChatGPT can show them.
// Spec: https://developers.openai.com/commerce/specs/file-upload/products (read 2027-01-02).
import { SITE, brandOf, googleCondition, googleImages, productDescription, productTitle, productUrl } from "./google.mjs";
import { codesOf, validGtin } from "./product-codes.mjs";

const CATEGORY = {
  "Business laptops": "Electronics > Computers > Laptops",
  Workstations: "Electronics > Computers > Laptops",
  "2-in-1 & tablets": "Electronics > Computers > 2-in-1 Laptops & Tablets",
  Desktops: "Electronics > Computers > Desktop Computers",
  Phones: "Electronics > Mobile Phones",
};
const VAGUE = /\b(vary|varies|several models|we confirm (the |your )?(phone )?(model|type))/i;

/** Why an item can't go in the feed, or "" when it can. OpenAI needs a real brand and a photo of the exact item. */
export function leaveOut(item) {
  if (item.specs.some((s) => VAGUE.test(s))) return "exact model is picked at sale time";
  if (!brandOf(item.name)) return "no brand";
  if (item.photoNote) return "photo is only an illustration";
  if (!googleImages(item).length) return "no photo";
  if (!(item.price > 0)) return "no price";
  return "";
}

/** One feed record. Shipping cost differs by province and the feed takes one number, so it is left out
 * (left out means "not stated", never "free"). accepts_returns is left out too: /returns covers defects only. */
export function feedRow(item) {
  const [image, ...more] = googleImages(item);
  const { mpn, gtin } = codesOf(item) || {};
  return {
    item_id: item.sku || item.id,
    title: productTitle(item),
    description: productDescription(item),
    url: productUrl(item),
    brand: brandOf(item.name),
    ...(mpn ? { mpn } : {}),
    ...(gtin ? { gtin: String(gtin) } : {}),
    seller_name: "Toronto Gadgets",
    seller_url: SITE,
    image_url: image,
    ...(more.length ? { additional_image_urls: more.slice(0, 10) } : {}),
    availability: item.stock > 0 ? "in_stock" : "out_of_stock",
    price: `${(item.price / 100).toFixed(2)} ${item.currency || "CAD"}`,
    condition: googleCondition(item.condition), // never left empty: OpenAI would read that as new
    product_category: CATEGORY[item.category] || `Electronics > ${item.category}`,
    return_policy: `${SITE}/returns`,
    target_countries: ["CA"], // we only ship inside Canada
    is_eligible_search: true,
    is_ads_eligible: false, // ads cost money
    is_eligible_checkout: false,
  };
}

const REQUIRED = ["item_id", "title", "description", "url", "brand", "seller_name", "image_url", "availability", "price", "target_countries"];
const isUrl = (u) => typeof u === "string" && /^https:\/\/[^\s,]+$/.test(u) && URL.canParse(u);

/** Everything in these rows that breaks OpenAI's rules. Empty when the feed is good. */
export function feedErrors(rows) {
  const errors = [], seen = new Set();
  for (const r of rows) {
    const bad = (why) => errors.push(`${r.item_id}: ${why}`);
    for (const k of REQUIRED) if (!r[k]?.length) bad(`${k} missing`);
    if (seen.has(r.item_id)) bad("item_id used twice");
    seen.add(r.item_id);
    if (r.title?.length > 150) bad("title over 150 characters");
    if (r.description?.length > 5000) bad("description over 5000 characters");
    if (/<[a-z/]/i.test(r.description)) bad("description has HTML");
    for (const u of [r.url, r.image_url, r.seller_url, r.return_policy, ...(r.additional_image_urls || [])]) if (!isUrl(u)) bad(`bad link ${u}`);
    if (!/\.(jpe?g|png)$/i.test(r.image_url || "")) bad("photo is not a JPEG or PNG");
    if (!["in_stock", "out_of_stock"].includes(r.availability)) bad("availability");
    if (!/^\d+\.\d{2} CAD$/.test(r.price) || parseFloat(r.price) <= 0) bad(`price ${r.price}`);
    if (r.gtin !== undefined && !validGtin(r.gtin)) bad(`gtin ${r.gtin}`);
    if (!["new", "used"].includes(r.condition)) bad("condition");
  }
  return errors;
}

export const toJsonl = (rows) => rows.map((r) => JSON.stringify(r)).join("\n") + "\n";

/** Same rows as CSV, for the hand-upload button. Lists of links are comma separated, as OpenAI asks. */
export function toCsv(rows) {
  const keys = [...new Set(rows.flatMap(Object.keys))];
  const text = (k, v) => (v === undefined ? "" : k === "target_countries" ? JSON.stringify(v) : Array.isArray(v) ? v.join(",") : String(v));
  const cell = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [keys.join(","), ...rows.map((r) => keys.map((k) => cell(text(k, r[k]))).join(","))].join("\n") + "\n";
}
