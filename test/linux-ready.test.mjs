import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LINUX_READY, linuxOf } from "../shop/linux-ready.mjs";
const { items } = JSON.parse(readFileSync(new URL("../app/data/shop.json", import.meta.url), "utf8"));

test("every certificate points at the official pages and names a real shop item", () => {
  assert.equal(new Set(LINUX_READY.map((m) => m.name)).size, LINUX_READY.length);
  for (const m of LINUX_READY) {
    assert.match(m.ubuntu, /^https:\/\/ubuntu\.com\/certified\/\d{6}-\d{5}$/);
    if (m.redhat) assert.match(m.redhat, /^https:\/\/catalog\.redhat\.com\/en\/hardware\/system\/detail\/\d+$/);
    assert.match(m.release, /^\d\d\.04 LTS$/);
    assert.ok(items.some((i) => i.name === m.name), m.name);
  }
});
test("near matches are refused", () => {
  const no = (name, specs = []) => assert.equal(linuxOf({ name, specs }), undefined, name);
  no("Lenovo ThinkPad T14 Gen 5 (AMD)"); no("Lenovo ThinkPad T14 Gen 5", ["Ryzen 5 PRO 8540U"]);
  no("Lenovo ThinkPad X13 2-in-1 Gen 5"); no("HP ZBook Power G9"); no("HP ZBook Power G7");
  no("HP EliteBook 850 G6"); no("Microsoft Surface Pro 9"); no("Apple iMac 27-inch 5K (2019)");
  assert.ok(linuxOf({ name: "Lenovo ThinkPad T14 Gen 2", specs: ["i5-1135G7"] }));
});
