import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cleanCount, esuPerPc, quoteHref, replacements, runsWindows11 } from "../shop/win10.mjs";
const items = JSON.parse(readFileSync(new URL("../app/data/shop.json", import.meta.url))).items;
const laptop = (o) => ({ category: "Business laptops", name: "Test", specs: ["i5-1145G7", "16 GB RAM"], stock: 1, price: 50000, sku: "A", ...o });

test("Microsoft's price: doubling, and cumulative for a late start", () => {
  assert.equal(esuPerPc(2, false), 183); assert.equal(esuPerPc(2, true), 122);
  assert.equal(esuPerPc(3, false), 427); assert.equal(esuPerPc(3, true), 366);
});
test("Macs, desktops and older chips are never offered as Windows 11 replacements", () => {
  for (const i of items) if (/Apple|Surface Pro \(5th/.test(i.name) || i.category === "Desktops") assert.equal(runsWindows11(i), false, i.name);
  assert.equal(runsWindows11(laptop({ specs: ["i5-7300U", "16 GB RAM"] })), false);
  assert.equal(runsWindows11(laptop({ specs: ["i5", "16 GB RAM"] })), false);
  assert.equal(runsWindows11(laptop({})), true);
});
test("adds up the cheapest real units and never more than the stock", () => {
  const shelf = [laptop({ sku: "B", price: 70000 }), laptop({ stock: 2 }), laptop({ sku: "C", price: 100, stock: 0 }), laptop({ sku: "D", price: 100, specs: ["i5-1145G7", "8 GB RAM"] })];
  const r = replacements(shelf, 3);
  assert.equal(r.enough, true); assert.equal(r.total, 170000); assert.equal(r.from, 50000);
  assert.equal(replacements(shelf, 4).enough, false); assert.equal(replacements([], 1).enough, false);
  const many = Array.from({ length: 21 }, (_, n) => ({ item: laptop({ sku: `S${n}` }), qty: 1 }));
  assert.equal(quoteHref(21, many, true), "/quote?type=office&qty=21"); // more lines than a quote holds
  assert.equal(quoteHref(3, r.picks, true), "/quote?type=office&qty=3&items=A:2,B:1");
});
test("the count stays between 1 and 500", () => {
  assert.deepEqual(["", "0", "-4", "12", "9999", "x"].map(cleanCount), [1, 1, 1, 12, 500, 1]);
});
