import test from "node:test";
import assert from "node:assert/strict";
import { guessKind, matchWanted, pickLine, readPicks, requestHref, requestMailto, words } from "../shop/wanted.mjs";
const item = (name, specs, price = 60000, category = "Business laptops", stock = 1) => ({ name, specs, price, category, stock });
const t14g2 = item("Lenovo ThinkPad T14 Gen 2", ["i5-1135G7", "32 GB RAM", "256 GB SSD"], 59900);
const x13 = item("Lenovo ThinkPad X13 2-in-1 Gen 5", ["Core Ultra 5 135U", "16 GB RAM", "256 GB SSD"], 109900, "2-in-1 & tablets");
const zbook = item("HP ZBook Power G9", ["i7-12800H", "32 GB RAM", "512 GB SSD"], 125000, "Workstations");
const vague = item("Lenovo ThinkPad P1 Gen 2", ["Core i7", "32 GB RAM"], 104900, "Workstations");
const tower = item("Dell Precision 5820 Tower", ["Core i9-10920X", "64 GB RAM", "2 TB SSD"], 254900, "Desktops");
const all = [zbook, t14g2, x13, vague, tower];
const find = (raw, items = all) => matchWanted(readPicks(raw), items).map((i) => i.name);
test("picks match processor, memory, storage and year", () => {
  assert.deepEqual(find({ cpu: "i7", ram: "16", ssd: "512", year: "2022" }), [zbook.name]);
  assert.deepEqual(find({ ram: "16", year: "2024" }), [x13.name]);
  assert.deepEqual(find({ kind: "desktop", cpu: "i9", ram: "32" }), [tower.name]);
});
test("a spec the listing doesn't give is not a match", () => assert.deepEqual(find({ cpu: "i7", year: "2020" }), [zbook.name]));
test("a named model matches, filler words ignored", () => assert.deepEqual(find({ model: "a used ThinkPad T14 gen 2 laptop with 32GB RAM" }), [t14g2.name]));
test("2-in-1 is not generation 2", () => assert.deepEqual(find({ model: "ThinkPad X13 Gen 2" }), []));
test("budget and stock are respected", () => {
  assert.deepEqual(find({ model: "thinkpad t14", max: 500 }), []);
  assert.deepEqual(find({ model: "thinkpad t14", max: 599 }), [t14g2.name]);
  assert.deepEqual(find({ model: "thinkpad t14" }, [{ ...t14g2, stock: 0 }]), []);
});
test("a vague request never matches", () => { for (const r of [{}, { ram: "16" }, { model: "Lenovo laptop" }, null]) assert.deepEqual(find(r), []); });
test("only values from the form are kept", () => {
  assert.deepEqual(readPicks({ kind: "x", cpu: "<b>", ram: 16, model: "a\nb", qty: 4, max: -1 }), { kind: "laptop", use: "personal", cpu: "", ram: "16", ssd: "", year: "", model: "a b", qty: 0, max: 0 });
  assert.equal(readPicks({ kind: "phone", cpu: "i7" }).cpu, "");
  assert.equal(pickLine(readPicks({ cpu: "i7", ram: "16", ssd: "1024" })), "Laptop, Intel i7, 16 GB RAM, 1 TB SSD");
});
test("guesses the kind of device", () => {
  assert.deepEqual(["iphone 13", "headphones", "ipad air", "thinkpad", "cell phone"].map(guessKind), ["phone", "other", "tablet", "laptop", "phone"]);
  assert.equal(requestHref(x13), "/request?kind=tablet&model=Lenovo%20ThinkPad%20X13%202-in-1%20Gen%205");
});
test("words", () => assert.deepEqual(words("ThinkPad T14 Gen 2, 16 GB"), ["thinkpad", "t14", "gen2", "16gb"]));
test("the email link carries the picks and leaves the rest to fill in", () => {
  const url = new URL(requestMailto(readPicks({ cpu: "i7", ram: "16", use: "business", model: "T14 & dock" })));
  assert.equal(url.pathname, "info@torontogadgets.com");
  assert.equal(url.searchParams.get("subject"), "Device I want: T14 & dock");
  assert.deepEqual(url.searchParams.get("body").split("\r\n").slice(2, -2), ["Device: Laptop", "Model: T14 & dock", "Processor: Intel i7", "RAM: 16 GB+", "SSD: ", "Year / gen: ", "For: Business", "How many: ", "Budget: "]);
  assert.match(new URL(requestMailto(readPicks({ kind: "other" }))).searchParams.get("body"), /Device: Something else\r\nModel: \r\nFor: Personal\r\nBudget: /);
});
