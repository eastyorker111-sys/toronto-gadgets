import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readSpecs, findLaptops, QUESTIONS, clearBest, fitRows, isComputer, isLaptop } from "../shop/specs.mjs";

const pc = (specs, extra = {}) => ({ id: specs.join(), name: "Test Laptop", category: "Business laptops", price: 60000, stock: 1, blurb: "", specs, ...extra });

test("reads processor generation, memory, storage, screen and touch", () => {
  const s = readSpecs(pc(["i5-1145G7", "16 GB RAM", "1 TB SSD", "14″ FHD touch"]));
  assert.deepEqual([s.gen, s.ram, s.storage, s.screen, s.touch, s.cpuLabel], [11, 16, 1024, 14, true, "i5-1145G7 (11th gen)"]);
  assert.equal(readSpecs(pc(["i7-8850H"])).gen, 8);
  assert.equal(readSpecs(pc(["i5-1035G7"])).gen, 10);
  assert.equal(readSpecs(pc(["i5-12500H"])).cpuLabel, "i5-12500H (12th gen)");
  assert.equal(readSpecs(pc(["i7-1360P (13th gen)"])).cpuLabel, "i7-1360P (13th gen)");
});
test("missing facts stay unknown", () => {
  const s = readSpecs(pc(["Core i7", "RTX A2000"]));
  assert.deepEqual([s.gen, s.speed, s.ram, s.storage, s.screen, s.touch, s.gpu], [null, null, null, null, null, null, "RTX A2000"]);
  assert.equal(readSpecs(pc(["i7-11800H", "NVIDIA T1200"])).cpu, "i7-11800H");
});
test("newer and higher-power chips rank higher", () => {
  const v = (c) => readSpecs(pc([c])).speed;
  assert.ok(v("i5-1345U") > v("i5-1235U") && v("i5-1235U") > v("i5-1145G7"));
  assert.ok(v("i7-12800H") > v("i7-1255U") && v("Core Ultra 7 255H") > v("Core Ultra 5 135U"));
});
test("a tie or an unknown has no winner", () => {
  assert.equal(clearBest([16, 32, 16]), 1);
  assert.equal(clearBest([32, 32, 16]), -1);
  assert.equal(clearBest([32, null]), -1);
});
test("finder answers every combination from the current shop, inside the budget", async () => {
  const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
  const keys = (q) => QUESTIONS[q].options.map(([k]) => k);
  for (const f of keys("for")) for (const spend of keys("spend")) for (const want of keys("want")) {
    const { picks, exact } = findLaptops(items, { for: f, spend, want });
    assert.ok(picks.length > 0, `${f}/${spend}/${want}`);
    assert.equal(new Set(picks.map((p) => p.item.name)).size, picks.length);
    for (const p of picks) {
      assert.ok(isLaptop(p.item) && p.item.stock > 0 && p.why);
      if (spend === "low") assert.ok(p.item.price < 70000);
      if (exact && want === "touch") assert.equal(readSpecs(p.item).touch, true);
    }
  }
});
test("sold-out laptops are never suggested", () => {
  assert.equal(findLaptops([pc(["i5-1145G7"], { stock: 0 })], { for: "school", spend: "low", want: "speed" }).picks.length, 0);
});
test("every computer in the shop gets fit rows", async () => {
  const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
  for (const i of items.filter(isComputer)) assert.ok(fitRows(i).every((r) => r.score >= 10 && r.score <= 100));
});
