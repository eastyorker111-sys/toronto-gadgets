import test from "node:test";
import assert from "node:assert/strict";
import { checkIsFresh, memoryLaptops, memoryWords, priceRange } from "../shop/memory.mjs";
import { pageTitle, productTitle } from "../shop/google.mjs";

const pc = (specs, extra = {}) => ({ id: specs.join(), sku: specs.join(), name: "Lenovo ThinkPad T14 Gen 2", category: "Business laptops", condition: "Tested & used (Good)", price: 60000, stock: 1, blurb: "", specs, ...extra });
const big = pc(["i5-1135G7", "32 GB RAM", "256 GB SSD"]);

test("lists only laptops in stock with 32GB or more, lowest price first", () => {
  const huge = pc(["i7-11800H", "64 GB RAM"], { price: 50000 });
  const list = memoryLaptops([big, huge, pc(["i5", "16 GB RAM"]), pc(["i7", "32 GB RAM"], { stock: 0 }), pc(["32 GB storage"], { category: "Phones" }), pc(["i9", "64 GB RAM"], { category: "Desktops" })]);
  assert.deepEqual(list, [huge, big]);
});
test("32GB comes right after the name in the page title and the Google feed title", () => {
  assert.equal(pageTitle(big, [big]), "Lenovo ThinkPad T14 Gen 2 Laptop, 32GB RAM, i5-1135G7, 256 GB SSD");
  assert.match(productTitle(big), /^Lenovo ThinkPad T14 Gen 2 Laptop, 32GB RAM, i5-1135G7, 256 GB SSD/);
  const small = pc(["i5-1135G7", "16 GB RAM", "256 GB SSD"]);
  assert.equal(memoryWords(small), "");
  assert.match(productTitle(small), /^Lenovo ThinkPad T14 Gen 2 Laptop, i5-1135G7, 16 GB RAM, 256 GB SSD/);
  assert.equal(pageTitle(small, [small]), "Lenovo ThinkPad T14 Gen 2 Laptop, i5-1135G7, 16 GB RAM, 256 GB SSD");
});
test("an old price check is not shown", () => {
  assert.equal(checkIsFresh("2027-01-01", new Date("2027-02-10T12:00:00Z")), true);
  assert.equal(checkIsFresh("2027-01-01", new Date("2027-02-16T12:00:00Z")), false);
  assert.deepEqual(priceRange([{ type: "A", price: 2 }, { type: "A", price: 5 }, { type: "B", price: 1 }], "A"), { low: 2, high: 5 });
});
