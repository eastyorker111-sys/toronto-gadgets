import test from "node:test";
import assert from "node:assert/strict";
import { eligible, quoteHref, HOLD } from "../app/student-funding/eligible.mjs";
const base = { name: "Dell Latitude 3320", category: "Business laptops", condition: "New", stock: 1, price: 5, specs: [] };
test("only new, in-stock computers are offered for student funding", () => {
  const items = [
    { ...base, sku: "A", price: 9 }, { ...base, sku: "B" },
    { ...base, sku: "C", condition: "Open box" }, { ...base, sku: "D", condition: "Tested & used (Excellent)" },
    { ...base, sku: "E", stock: 0 }, { ...base, sku: "F", category: "Audio" }, { ...base, sku: HOLD[0] },
  ];
  assert.deepEqual(eligible(items).map((i) => i.sku), ["B", "A"]);
});
test("quote link follows the quote page's address format", () => {
  assert.equal(quoteHref("TG-106"), "/quote?type=student&qty=1&items=TG-106:1");
});
