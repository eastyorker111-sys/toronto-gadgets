import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { level, sortStock, facts } from "../shop/requirements.mjs";
import { PROGRAMS, programBySlug } from "../shop/software.mjs";

const pc = (specs, extra = {}) => ({ id: specs.join(), name: "Test Laptop", category: "Workstations", price: 60000, stock: 1, blurb: "", specs, ...extra });
const at = (slug, item) => level(item, programBySlug(slug)).level;
const big = pc(["i9-12900H", "64 GB RAM", "2 TB SSD", "RTX 3080 Ti 16 GB"]);

test("levels follow the makers' numbers", () => {
  assert.equal(at("revit", big), "recommended");
  assert.equal(at("autocad", big), "minimum"); // 2.5 GHz base, Autodesk recommends 3
  assert.equal(at("autocad", pc(["i7-11800H", "64 GB RAM", "512 GB SSD", "T1200"])), "near");
  assert.equal(at("revit", pc(["i7-11800H", "32 GB RAM", "1 TB SSD", "T1200"])), "minimum");
  assert.equal(at("after-effects", pc(["i7-12800H", "8 GB RAM", "RTX A1000"])), "below");
});
test("a missing fact is asked about, never assumed", () => {
  assert.equal(at("revit", pc(["i7-12800H", "32 GB RAM", "512 GB SSD"])), "ask");
  assert.equal(at("premiere-pro", pc(["Core i7", "32 GB RAM", "Quadro"])), "ask");
  assert.equal(at("matlab", pc(["i7-12800H"])), "ask");
  assert.equal(facts(pc(["i7-12800H", "RTX A1000"])).vramOrMore, true);
});
test("no card in the listing never counts as a card", () => {
  const plain = pc(["i5-1135G7", "32 GB RAM", "256 GB SSD"], { category: "Business laptops" });
  assert.equal(at("revit", plain), "below");
  assert.equal(at("fusion", plain), "minimum");
  assert.equal(at("revit", pc(["i7-1360P", "32 GB RAM", "Intel graphics"])), "below");
});
test("SolidWorks: only a certified pair passes", () => {
  const specs = ["i7-13700HX", "32 GB RAM", "1 TB SSD", "RTX 2000 Ada"];
  assert.equal(at("solidworks", pc(specs, { name: "Lenovo ThinkPad P16 Gen 2" })), "recommended");
  assert.equal(at("solidworks", pc(specs)), "near");
});
test("sold-out, Apple and non-computers are never shown", () => {
  const g = sortStock([{ ...big, stock: 0 }, { ...big, name: "Apple iMac" }, { ...big, category: "Audio" }], programBySlug("revit"));
  assert.equal(Object.values(g).flat().length, 0);
});
test("every program has a source, a date, and sorts today's shop", async () => {
  const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
  for (const p of PROGRAMS) {
    assert.ok(/^https:\/\//.test(p.source.url) && /^\d{4}-\d\d-\d\d$/.test(p.checked) && p.table.every((r) => r.length === 3), p.slug);
    const g = sortStock(items, p);
    if (g.near.length) assert.ok(p.near, `${p.slug} needs words for "near"`);
    if (process.env.SHOW) console.log(p.slug, Object.entries(g).map(([k, v]) => `\n  ${k}: ${v.map((x) => `${x.item.sku} ${x.item.name} $${x.item.price / 100}`).join("; ")}`).join(""));
  }
});
