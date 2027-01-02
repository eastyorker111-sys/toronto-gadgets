import test from "node:test";
import assert from "node:assert/strict";
import { checkFit, rankFits } from "../shop/school-fit.mjs";
import { PROGRAMS, SCHOOLS, needRows } from "../shop/school-programs.mjs";

const pc = (name, specs, extra = {}) => ({ id: name + specs, name, category: "Business laptops", price: 60000, stock: 1, blurb: "", specs, ...extra });
const ws = (name, specs) => pc(name, specs, { category: "Workstations" });
const need = (slug) => PROGRAMS.find((p) => p.slug === slug).need;
const v = (item, n) => checkFit(item, n).verdict;

test("meets, misses and unknowns", () => {
  const n = need("conestoga-computer-programming");
  assert.equal(v(pc("Lenovo ThinkPad T14 Gen 2", ["i5-1135G7", "32 GB RAM", "512 GB SSD"]), n), "meets");
  assert.equal(v(pc("Lenovo ThinkPad T14 Gen 2", ["i5-1135G7", "32 GB RAM", "256 GB SSD"]), n), "no");
  assert.equal(v(pc("HP EliteBook 850 G6", ["i5-8265U", "16 GB RAM", "512 GB SSD", "15.6″"]), n), "no");
  assert.equal(v(pc("Some Laptop", ["Core i7", "16 GB RAM", "512 GB SSD", "14″"]), n), "ask"); // generation unknown
  assert.equal(v(pc("Some Laptop", ["i5-1135G7", "16 GB RAM", "14″"]), n), "ask"); // storage unknown
});
test("a higher number on an older chip does not pass a generation rule", () => {
  assert.equal(v(pc("X", ["i7-8850H", "16 GB RAM", "512 GB SSD", "14″"]), need("conestoga-business")), "no");
  assert.equal(v(pc("X", ["Core Ultra 5 135U", "16 GB RAM", "512 GB SSD", "14″"]), need("conestoga-business")), "meets");
  assert.equal(v(pc("X", ["Core Ultra 5 135U", "16 GB RAM", "512 GB SSD", "14″"]), need("centennial-cybersecurity")), "no"); // asks for i7
  assert.equal(v(pc("X", ["Ryzen 5 PRO 8540U", "16 GB RAM", "512 GB SSD", "14″"]), need("conestoga-business")), "meets");
});
test("graphics: built-in fails, small cards fail, unlisted cards are a question", () => {
  const n = need("uoft-daniels-architecture");
  assert.equal(v(pc("X", ["i7-1265U", "32 GB RAM", "512 GB SSD"]), n), "no");
  assert.equal(v(ws("X", ["i7-11800H", "32 GB RAM", "512 GB SSD", "T1200"]), n), "no");
  assert.equal(v(ws("X", ["i7-13700HX", "32 GB RAM", "1 TB SSD", "RTX 2000 Ada"]), n), "meets");
  assert.equal(v(ws("X", ["i7-12800H", "32 GB RAM", "512 GB SSD"]), n), "ask");
  const pro = need("ontario-tech-engineering");
  assert.equal(v(ws("X", ["i7-11800H", "32 GB RAM", "512 GB SSD", "T1200"]), pro), "meets");
  assert.equal(v(ws("X", ["i9-12900H", "64 GB RAM", "2 TB SSD", "RTX 3080 Ti 16 GB"]), pro), "no"); // gaming card
});
test("Windows-only lists turn Macs away, and a missing port is only a question", () => {
  const mac = pc("Apple MacBook Pro 14″ (2021)", ["Apple M1 Pro", "16 GB RAM", "1 TB SSD"]);
  assert.equal(v(mac, need("conestoga-project-management")), "no");
  assert.equal(v(pc("Microsoft Surface Pro 8", ["i5-1135G7", "16 GB RAM", "256 GB SSD"]), need("conestoga-business")), "ask");
});
test("\"current generation\" is never confirmed by us", () => {
  assert.equal(v(ws("X", ["i7-13700HX", "32 GB RAM", "1 TB SSD", "RTX 2000 Ada", "16″"]), need("george-brown-construction-civil")), "ask");
});
test("results are in stock, cheapest first, and the drive list misses only storage", () => {
  const n = need("conestoga-computer-programming");
  const a = pc("Lenovo ThinkPad T14 Gen 2", ["i5-1135G7", "16 GB RAM", "512 GB SSD"], { price: 2 }), b = { ...a, id: "b", price: 1 }, gone = { ...a, id: "c", stock: 0 };
  const small = pc("Lenovo ThinkPad T14 Gen 2", ["i5-1135G7", "16 GB RAM", "256 GB SSD"]), weak = pc("Lenovo ThinkPad T14 Gen 2", ["i5-1135G7", "8 GB RAM", "256 GB SSD"]);
  const r = rankFits([a, b, gone, small, weak], n);
  assert.deepEqual(r.meets.map((x) => x.item.id), ["b", a.id]);
  assert.deepEqual(r.drive.map((x) => x.item.id), [small.id]);
});
test("every program has a known school, its own address, a school page and readable rows", () => {
  assert.equal(new Set(PROGRAMS.map((p) => p.slug)).size, PROGRAMS.length);
  for (const p of PROGRAMS) {
    assert.ok(SCHOOLS[p.school], p.slug);
    assert.match(p.source, /^https:\/\/[^/]*(conestogac\.on\.ca|utoronto\.ca|torontomu\.ca|uwaterloo\.ca|centennialcollege\.ca|georgebrown\.ca|senecapolytechnic\.ca|durhamcollege\.ca|ontariotechu\.ca)\//);
    assert.match(p.read, /^202[67]-\d\d-\d\d$/);
    assert.ok(needRows(p).every(([k, t]) => k && !/undefined/.test(t)), p.slug);
    assert.ok(!(p.need.windows && p.need.mac), p.slug);
  }
});
