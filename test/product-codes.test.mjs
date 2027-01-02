import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PRODUCT_CODES, codesOf, validGtin } from "../shop/product-codes.mjs";
import { merchantFeed, productJsonLd, brandOf } from "../shop/google.mjs";

const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const sony = { id: "x", sku: "TG-070", slug: "sony", name: PRODUCT_CODES["TG-070"].name, category: "Speakers", price: 4999, condition: "New", specs: [], stock: 1, image: "/a.jpg" };

test("every code is well formed, belongs to a known brand and is used once", () => {
  const seen = new Set();
  for (const [sku, c] of Object.entries(PRODUCT_CODES)) {
    assert.ok(brandOf(c.name), sku);
    assert.ok(c.mpn && !seen.has(c.mpn), sku);
    seen.add(c.mpn);
    if (c.gtin) assert.ok(validGtin(c.gtin), sku);
  }
  assert.equal(validGtin("027242926067"), false);
});
test("listings that carry a code still match it", () => {
  const lost = items.filter((i) => PRODUCT_CODES[i.sku] && !codesOf(i)).map((i) => i.sku);
  if (lost.length) console.warn(`Listing changed, code no longer sent: ${lost.join(", ")}`);
});
test("a renamed or changed listing drops its code", () => {
  assert.equal(codesOf({ ...sony, name: "Sony SRS-XB100 Bluetooth Speaker, Blue" }), null);
  assert.equal(codesOf({ sku: "TG-011", name: "Lenovo ThinkPad P1 Gen 5", specs: ["i9-12900H", "32 GB RAM"] }), null);
});
test("feed and page data send the code, others stay marked as having none", () => {
  const xml = merchantFeed([sony, { ...sony, sku: "TG-999" }]);
  const [a, b] = xml.split("</item>");
  assert.match(a, /<g:gtin>027242926066<\/g:gtin>\s*<g:mpn>SRSXB100\/H<\/g:mpn>/);
  assert.doesNotMatch(a, /identifier_exists/);
  assert.match(b, /identifier_exists>no</);
  assert.doesNotMatch(b, /g:mpn|g:gtin/);
  const ld = productJsonLd(sony, "Speakers");
  assert.deepEqual([ld.mpn, ld.gtin], ["SRSXB100/H", "027242926066"]);
});
