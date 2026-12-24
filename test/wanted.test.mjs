import test from "node:test";
import assert from "node:assert/strict";
import { matchWanted, words } from "../shop/wanted.mjs";
const item = (name, specs, price = 60000, stock = 1) => ({ name, specs, price, stock });
const t14g2 = item("Lenovo ThinkPad T14 Gen 2", ["i5-1135G7", "32 GB RAM", "256 GB SSD"], 59900);
const x13 = item("Lenovo ThinkPad X13 2-in-1 Gen 5", ["16 GB RAM"], 109900);
const pro5 = item("Microsoft Surface Pro (5th Gen)", ["i5", "16 GB RAM"], 75900);
const all = [x13, t14g2, pro5];
test("sizes and generations stay together", () => assert.deepEqual(words("ThinkPad T14 Gen 2, 16 GB"), ["thinkpad", "t14", "gen2", "16gb"]));
test("a named model matches, filler words ignored", () => assert.deepEqual(matchWanted("Looking for a used ThinkPad T14 gen 2 laptop with 32GB RAM", 0, all), [t14g2]));
test("2-in-1 is not generation 2", () => assert.deepEqual(matchWanted("ThinkPad X13 Gen 2", 0, all), []));
test("5th gen matches gen 5", () => assert.deepEqual(matchWanted("Surface Pro gen 5", 0, all), [pro5]));
test("budget and stock are respected", () => {
  assert.deepEqual(matchWanted("thinkpad t14", 50000, all), []);
  assert.deepEqual(matchWanted("thinkpad t14", 59900, all), [t14g2]);
  assert.deepEqual(matchWanted("thinkpad t14", 0, [{ ...t14g2, stock: 0 }]), []);
});
test("one vague word never matches", () => { for (const q of ["laptop", "Lenovo laptop", "", "!!"]) assert.deepEqual(matchWanted(q, 0, all), []); });
