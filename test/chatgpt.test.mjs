import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { feedErrors, feedRow, leaveOut, toCsv } from "../shop/chatgpt.mjs";

const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const rows = items.filter((i) => !leaveOut(i)).map(feedRow);

test("the real catalogue passes every rule, and price, stock and condition are the shop's", () => {
  assert.ok(rows.length > 20);
  assert.deepEqual(feedErrors(rows), []);
  for (const r of rows) {
    const i = items.find((x) => x.sku === r.item_id);
    assert.equal(r.price, `${(i.price / 100).toFixed(2)} CAD`);
    assert.equal(r.availability === "in_stock", i.stock > 0);
    assert.equal(r.condition, i.condition === "New" ? "new" : "used");
    assert.doesNotMatch(r.title + r.description, /refurbished/i);
  }
});

test("items without a brand, an exact model or a real photo stay out", () => {
  const ok = { ...items.find((i) => !leaveOut(i)) };
  assert.equal(leaveOut({ ...ok, name: "USB Car Charger" }), "no brand");
  assert.ok(leaveOut({ ...ok, specs: ["Brand and model vary"] }));
  assert.ok(leaveOut({ ...ok, photoNote: "Photo is for illustration only." }));
});

test("mistakes are caught", () => {
  const r = rows[0];
  for (const broken of [{ price: "$5" }, { price: "0.00 CAD" }, { brand: "" }, { availability: "yes" }, { url: "/shop/x" }, { condition: "" }, { gtin: "012345678900" }, { image_url: "https://a.ca/x.webp" }])
    assert.ok(feedErrors([{ ...r, ...broken }]).length, JSON.stringify(broken));
  assert.ok(feedErrors([r, r]).length);
});

test("CSV keeps quotes and lists in one cell", () => {
  assert.equal(toCsv([{ a: 'a 15" x', target_countries: ["CA"], l: ["x", "y"] }]), 'a,target_countries,l\n"a 15"" x","[""CA""]","x,y"\n');
});
