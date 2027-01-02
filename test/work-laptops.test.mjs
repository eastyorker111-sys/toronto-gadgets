import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { AI_MODELS, JOBS, aiGroups, jobPicks, powerful, powerList } from "../shop/work-laptops.mjs";
import { programBySlug } from "../shop/software.mjs";

const pc = (specs, extra = {}) => ({ id: specs.join(), sku: specs.join(), name: "Test Laptop", category: "Workstations", price: 60000, stock: 1, blurb: "", specs, ...extra });
const office = { category: "Business laptops" };
const where = (item) => Object.entries(aiGroups([item])).find(([, l]) => l.length)?.[0];

test("powerful means 32 GB, or 16 GB with a graphics card", () => {
  assert.ok(powerful(pc(["i7-11800H", "16 GB RAM", "T1200"])));
  assert.ok(powerful(pc(["i5-1135G7", "32 GB RAM"], office)));
  assert.ok(!powerful(pc(["i5-1135G7", "16 GB RAM"], office)));
  assert.ok(!powerful(pc(["i9", "64 GB RAM"], { stock: 0 })));
});
test("AI groups follow memory and graphics memory, and never guess a card", () => {
  assert.equal(where(pc(["i9-12900H", "64 GB RAM", "RTX 3080 Ti 16 GB"])), "strong");
  assert.equal(where(pc(["i7-11800H", "64 GB RAM", "T1200"])), "mid");
  assert.equal(where(pc(["i7-12800H", "16 GB RAM", "RTX A1000"])), "small");
  assert.equal(where(pc(["i5-1135G7", "32 GB RAM"], office)), "slow");
  assert.equal(where(pc(["i7-12800H", "32 GB RAM"])), "ask");
  assert.equal(where(pc(["Core i7", "32 GB RAM", "Quadro"])), "ask");
  assert.equal(where(pc(["i5-1135G7", "16 GB RAM"], office)), undefined);
  assert.equal(where(pc(["Core i9", "32 GB RAM", "Radeon 8 GB"], { name: "Apple MacBook Pro" })), undefined);
});
test("picks are in stock, meet the list and aren't repeated", async () => {
  const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
  for (const job of JOBS) {
    assert.ok(job.programs.every(programBySlug), job.key);
    const { picks, count } = jobPicks(items, job);
    assert.equal(new Set(picks.map((p) => p.item.id)).size, picks.length);
    assert.ok(picks.length <= 4 && count >= picks.length, job.key);
    assert.ok(picks.every((p) => p.item.stock > 0 && p.checks.every((c) => c.state === "yes")), job.key);
    if (process.env.SHOW) console.log(job.key, count, picks.map((p) => [p.label, p.item.sku, p.item.name, p.item.price / 100, ...p.checks.map((c) => c.text)].join(" | ")));
  }
  const g = aiGroups(items);
  // These listings don't name the exact card. Once the sheet does, they move up by themselves.
  for (const sku of ["TG-007", "TG-013", "TG-014", "TG-023", "TG-037", "TG-109", "TG-111", "TG-124"]) {
    const item = items.find((i) => i.sku === sku);
    if (item?.stock > 0 && !/RTX|T\d{3,4}/.test(item.specs.join(" "))) assert.ok(g.ask.some((f) => f.item.sku === sku), sku);
  }
  if (process.env.SHOW) {
    for (const [k, l] of Object.entries(g)) console.log(k, l.map((f) => [f.item.sku, f.item.name, f.item.price / 100, ...f.checks.map((c) => c.text)].join(" | ")));
    console.log(powerList(items).map((i) => i.sku).join(" "));
  }
});
test("the biggest AI model is never shown as fitting a 64 GB laptop", () => {
  const last = AI_MODELS[AI_MODELS.length - 1];
  assert.ok(last.gb > 64 && /More than 64/.test(last.laptop));
  assert.ok(AI_MODELS.every((m) => m.source.startsWith("https:")));
});
