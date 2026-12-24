import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ROUNDS, guessRound, guessScale, judge, torontoDay } from "../shop/play.mjs";
const items = JSON.parse(readFileSync(new URL("../app/data/shop.json", import.meta.url))).items;
const names = (l) => l.map((i) => i.name);
test("the price game: same five all day, others the next day, inside the slider", () => {
  const a = guessRound(items, "2026-12-24"), b = guessRound([...items].reverse(), "2026-12-24"), c = guessRound(items, "2026-12-25");
  assert.equal(a.length, ROUNDS); assert.deepEqual(names(a), names(b)); assert.notDeepEqual(names(a), names(c));
  for (let d = 1; d < 60; d++) for (const i of guessRound(items, `day${d}`)) {
    const { min, max } = guessScale(i); assert.ok(i.stock > 0 && i.price / 100 >= min && i.price / 100 <= max, i.name);
  }
});
test("sold-out items never appear", () => {
  const none = items.map((i) => ({ ...i, stock: 0 }));
  assert.equal(guessRound(none, "x").length, 0);
});
test("the verdict matches the guess", () => {
  const laptop = { category: "Business laptops", price: 69900 };
  assert.equal(judge(laptop, 700).title, "Spot on."); assert.equal(judge(laptop, 800).title, "So close.");
  assert.equal(judge(laptop, 1200).title, "It’s less than you think."); assert.equal(judge(laptop, 400).title, "A little more than that.");
});
test("Toronto's day, not UTC's", () => assert.equal(torontoDay(new Date("2026-12-25T03:00:00Z")), "2026-12-24"));
