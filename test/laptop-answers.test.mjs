import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { addAnswersToFeed, factsFor, laptopAnswers } from "../shop/laptop-answers.mjs";
import { merchantFeed } from "../shop/google.mjs";
import { isComputer } from "../shop/specs.mjs";
import { loadModelGuides } from "../scripts/load-model-guides.mjs";

const guides = await loadModelGuides();
const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const pc = (name, specs, extra = {}) => ({ id: name, sku: name, name, category: "Business laptops", condition: "Tested & used (Good)", price: 50000, stock: 1, blurb: "", specs, ...extra });
const find = (item, re) => laptopAnswers(item, guides).find((x) => re.test(x.q))?.a;

test("every computer gets answers inside Google's limits, with no price or date", () => {
  for (const i of items.filter(isComputer)) {
    const all = laptopAnswers(i, guides), g = all.filter((x) => x.google);
    assert.ok(g.length >= 1 && g.length <= 30, i.sku);
    assert.equal(new Set(all.map((x) => x.q)).size, all.length);
    for (const x of all) assert.ok(x.q.length <= 1000 && x.a.length <= 1000 && !/undefined|null|NaN|\.\./.test(x.q + x.a), `${i.sku}: ${x.a}`);
    assert.ok(g.reduce((n, x) => n + x.q.length + x.a.length, 0) <= 10000);
    for (const x of g) assert.ok(!/\$|\b20\d\d-|refurbish/i.test(x.a), x.a);
  }
});
test("other products get none", () => {
  assert.deepEqual(laptopAnswers(pc("JBL Tune", [], { category: "Audio" }), guides), []);
});
test("soldered memory is a no, slots are a yes, unknown models are not guessed", () => {
  assert.match(find(pc("Lenovo ThinkPad T14s Gen 3", ["i5-1245U", "16 GB RAM"]), /memory/), /^No\..*This one has 16 GB/);
  assert.match(find(pc("Dell Latitude 5420", ["i5-1145G7"]), /memory/), /^Yes\./);
  const unknown = laptopAnswers(pc("Acme Book 9", ["i5-1145G7"]), guides).map((x) => x.q).join();
  assert.doesNotMatch(unknown, /memory|SSD|charger|Windows|battery|heavy/);
});
test("an AMD laptop never gets Intel facts, and a new item never claims a grade", () => {
  assert.match(factsFor(pc("Lenovo ThinkPad T14 Gen 5 (AMD)", ["Ryzen 5 PRO 8540U"]), guides).name, /AMD/);
  assert.equal(find(pc("Dell Precision 5570", [], { condition: "New" }), /condition|test/), undefined);
});
test("the feed carries the product answers for computers only", () => {
  const xml = addAnswersToFeed(merchantFeed(items), items, guides);
  const rows = xml.match(/<item>[\s\S]*?<\/item>/g);
  assert.equal(rows.length, merchantFeed(items).match(/<item>/g).length);
  for (const r of rows) {
    const item = items.find((i) => i.sku === /<g:id>([^<]*)/.exec(r)[1]);
    assert.equal((r.match(/<g:question_and_answer>/g) || []).length, laptopAnswers(item, guides).filter((x) => x.google).length);
  }
  assert.doesNotMatch(xml, /Can you ship it/);
});
