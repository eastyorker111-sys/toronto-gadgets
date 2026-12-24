import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DUELS, NEEDS, ROUNDS, USES, answerNeed, budgetsFor, duelPictures, guessRound, guessScale, judge, matchTaste, torontoDay } from "../shop/play.mjs";
const items = JSON.parse(readFileSync(new URL("../app/data/shop.json", import.meta.url))).items;
const names = (l) => l.map((i) => i.name);
test("every need answers with stock under the budget, one of each model", () => {
  for (const need of Object.keys(NEEDS)) for (const use of Object.keys(USES)) for (const under of budgetsFor(need)) {
    const got = answerNeed(items, { need, use, under });
    assert.ok(got.length <= 4 && new Set(names(got)).size === got.length);
    for (const i of got) assert.ok(i.stock > 0 && i.price < under * 100 && NEEDS[need].is(i));
  }
  assert.deepEqual(answerNeed(items, { need: "repair", use: "school", under: 0 }), []);
});
test("the price game: same five all day, others the next day, inside the slider", () => {
  const a = guessRound(items, "2026-12-24"), b = guessRound([...items].reverse(), "2026-12-24"), c = guessRound(items, "2026-12-25");
  assert.equal(a.length, ROUNDS); assert.deepEqual(names(a), names(b)); assert.notDeepEqual(names(a), names(c));
  for (let d = 1; d < 60; d++) for (const i of guessRound(items, `day${d}`)) {
    const { min, max } = guessScale(i); assert.ok(i.stock > 0 && i.price / 100 >= min && i.price / 100 <= max, i.name);
  }
});
test("sold-out items never appear", () => {
  const none = items.map((i) => ({ ...i, stock: 0 }));
  assert.equal(guessRound(none, "x").length, 0); assert.equal(matchTaste(none, {}).length, 0); assert.ok(duelPictures(none).flat().every((x) => x === null));
});
test("the verdict matches the guess", () => {
  const laptop = { category: "Business laptops", price: 69900 };
  assert.equal(judge(laptop, 700).title, "Spot on."); assert.equal(judge(laptop, 800).title, "So close.");
  assert.equal(judge(laptop, 1200).title, "It’s less than you think."); assert.equal(judge(laptop, 400).title, "A little more than that.");
});
test("Toronto's day, not UTC's", () => assert.equal(torontoDay(new Date("2026-12-25T03:00:00Z")), "2026-12-24"));
test("this or that: every mix of picks finds a match that agrees with something", () => {
  for (let n = 0; n < 16; n++) {
    const taste = Object.fromEntries(DUELS.map((d, k) => [d.key, (n >> k) & 1 ? d.b.v : d.a.v]));
    const got = matchTaste(items, taste); assert.equal(got.length, 3); assert.ok(got[0].why.length >= 2, JSON.stringify(taste));
  }
});
