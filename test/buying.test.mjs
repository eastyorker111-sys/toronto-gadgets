// The buying page: reading sellers' lists, the sums, and the real Worker behind a pretend shop. All numbers here are made up.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { deflateRawSync } from "node:zlib";
import { build } from "esbuild";
import { ceiling, judgeList, readMemory, readModel, readRows, readSettings, readShop, readUnit } from "../shop/buying.mjs";
import { sheetText } from "../shop/sheet.mjs";
import { isComputer } from "../shop/specs.mjs";
import { readFileSync } from "node:fs";

const S = { margin: 20, closeCut: 10, other: 10, cardPercent: 3, cardFixed: 0, tax: 0, parts: { charger: 20, ssd: { 256: 50, 512: 100, 1024: 200 }, ddr4: { 8: 30, 16: 60, 32: 120 }, ddr5: { 16: 150, 32: 300 } } };
const item = (sku, name, price, specs, condition = "Tested & used (Excellent)", category = "Business laptops") => ({ sku, name, price: price * 100, specs, condition, category, stock: 1, slug: sku.toLowerCase(), blurb: "" });
const SHOP = [
  item("A1", "Lenovo ThinkPad T14 Gen 2", 500, ["i5-1145G7", "16 GB RAM", "256 GB SSD"]),
  item("A2", "Lenovo ThinkPad T14 Gen 2", 700, ["Core i7", "32 GB RAM", "512 GB SSD"]),
  item("A3", "Dell Latitude 5420", 600, ["i5-1145G7", "32 GB RAM", "512 GB SSD"]),
  item("A4", "Lenovo ThinkPad T14s Gen 3", 800, ["i5-1245U", "16 GB RAM", "256 GB SSD"]),
  item("A5", "Dell Precision 5570", 1400, ["i7-12800H", "32 GB RAM", "512 GB SSD"], "New", "Workstations"),
];
const one = (line, s = S, shop = SHOP) => judgeList(line, shop, s).results[0];
const unit = (line) => { const u = readUnit(readRows(line).rows[0]); return u && [u.model.key, u.ram, u.disk, u.qty, u.ask === null ? null : u.ask / 100]; };

test("every computer in our own shop is understood", () => {
  const { items } = JSON.parse(readFileSync(new URL("../app/data/shop.json", import.meta.url)));
  assert.equal(readShop(items).length, items.filter(isComputer).length);
});
test("sellers' ways of writing a model", () => {
  for (const [text, key] of [["Lenovo T14 G2", "t14 g2"], ["ThinkPad T14 2nd Gen", "t14 g2"], ["X1 Carbon 9th Gen", "x1 carbon g9"], ["thinkpad x1 yoga gen 6", "x1 yoga g6"], ["T480s", "t480s"], ["X13 2-in-1 Gen 5", "x13 2in1 g5"], ["ThinkPad P15v Gen 3", "p15v g3"],
    ["HP 840 G8", "840 g8"], ["EliteBook x360 1030 G8", "x360 1030 g8"], ["ZBook Fury 15.6 inch G8", "zbook fury g8"], ["ZBook 15 G5", "zbook 15 g5"], ["Lat 7430", "latitude 7430"], ["Dell 5420", "latitude 5420"], ["Precision 5820 Tower", "precision 5820"], ["Dell Pro 16 Plus", "pro 16 plus"],
    ["Surface Pro (5th Gen)", "surface pro 5"], ["Surface Laptop 4 15″", "surface laptop 4"], ["MacBook Pro 14″ 2021 M1 Pro", "macbook pro 14 m1 pro"]]) assert.equal(readModel(text)?.key, key, text);
  assert.equal(readModel("Hi, these are available today"), null);
});
test("units, price, memory and drive from free text", () => {
  assert.deepEqual(unit("10x Lenovo ThinkPad T14 Gen 2 i5-1145G7 16GB 256GB SSD $320"), ["t14 g2", 16, 256, 10, 320]);
  assert.deepEqual(unit("5 - Dell Latitude 5420 i5 11th gen 8GB/256GB $250 each"), ["latitude 5420", 8, 256, 5, 250]);
  assert.deepEqual(unit("Dell Latitude 5430 i5-1235U 16/512 Grade B qty 12 @340"), ["latitude 5430", 16, 512, 12, 340]);
  assert.deepEqual(unit("15 Dell Latitude 7420 i7 16GB 256GB $4,500 for all"), ["latitude 7420", 16, 256, 15, 300]);
  assert.deepEqual(unit("ThinkPad X1 Carbon 9th gen i7 16GB 512GB 480"), ["x1 carbon g9", 16, 512, 1, 480]);
  assert.deepEqual(unit("T14 i5-1145G7 2x8GB 1TB"), ["t14 g2", 16, 1024, 1, null]);
  assert.deepEqual(unit("Precision 5570 i7-12800H 32GB 1TB RTX A1000 4GB, $900"), ["precision 5570", 32, 1024, 1, 900]);
  assert.deepEqual(readMemory("16GB RAM no SSD"), { ram: 16, disk: 0 });
  assert.deepEqual(readMemory("no ram or ssd"), { ram: 0, disk: 0 });
});
test("a spreadsheet with its own column names", () => {
  const t = 'Asset,Make,Model,Processor,Memory,Storage,Qty,Asking Price\n9981,Lenovo,"ThinkPad T14 Gen 2, black",i5-1145G7,16,256,3,"$1,000.50"\n9982,Dell,Latitude 5420,i5,8GB,None,1,200';
  const r = judgeList(t, SHOP, S).results;
  assert.deepEqual(r.map((x) => [x.qty, x.ask]), [[3, 100050], [1, 20000]]);
  assert.equal(readUnit(readRows(t).rows[1]).disk, 0);
});
test("the sum: price less profit, card fee, small costs and parts, rounded down to $5", () => {
  // 500 - 100 profit - 15 card - 10 other = 375
  assert.equal(ceiling(50000, S), 37500);
  const r = one("T14 Gen 2 i5 16GB 256GB $375");
  assert.deepEqual([r.max, r.verdict, r.like.sku], [37500, "buy", "A1"]);
  assert.equal(one("T14 Gen 2 i5 16GB 256GB $376").verdict, "high");
  // No drive: a $50 SSD comes off. No charger: $20.
  assert.equal(one("T14 Gen 2 i5 16GB no SSD").max, 32500);
  assert.equal(one("T14 Gen 2 i5 16GB 256GB no charger").max, 35500);
  // The cost of bringing the lot is shared by the units.
  assert.equal(judgeList("2 x T14 Gen 2 i5 16GB 256GB", SHOP, S, { bringCost: 50 }).results[0].max, 35000);
  assert.ok(one("T14 Gen 2 i5 16GB 256GB", { ...S, margin: 30 }).max < 37500);
});
test("never counts on a better computer than the one offered", () => {
  assert.equal(one("T14 Gen 2 i5 32GB 512GB").like.sku, "A1"); // not the i7 price
  const vague = one("T14 Gen 2");
  assert.equal(vague.like.sku, "A1"); assert.equal(vague.firm, false); assert.match(vague.notes.join(" "), /Ask about the memory, drive and processor/);
  const used = one("Precision 5570 i7 32GB 512GB used $100"); // ours is new
  assert.equal(used.sell, 126000); assert.equal(used.verdict, "check");
  // A model we don't list goes by the lowest close one, never above a newer one.
  const close = one("Latitude 7420 i5-1145G7 16GB 256GB");
  assert.equal(close.sell, 45000); assert.equal(close.close, true);
  assert.ok(one("ThinkPad T490 i5-8365U 16GB 256GB").sell < 45000);
});
test("what to leave alone or ask about", () => {
  assert.equal(one("T14 Gen 2 i5 16GB 256GB BIOS locked $50").status, "skip");
  assert.equal(one("T14 Gen 2 i5 16GB 256GB, no BIOS lock $50").status, "ok");
  assert.equal(one("ThinkPad T470 i5 8GB 256GB $20").status, "skip");
  assert.equal(one("ThinkPad T14 16GB").status, "ask");
  assert.equal(one("Dell XPS 13 9310 i7 16GB 512GB").status, "none");
  const broken = one("T14 Gen 2 i5 16GB 256GB cracked screen $100");
  assert.equal(broken.verdict, "check"); assert.match(broken.notes.join(" "), /repair/);
  assert.deepEqual(judgeList("Hello, all sold without chargers:\nT14 Gen 2 i5 16GB 256GB", SHOP, S).results[0].max, 35500);
});
test("settings must all be there and sensible", () => {
  assert.deepEqual(readSettings(JSON.parse(JSON.stringify(S))), S);
  for (const bad of [null, {}, { ...S, margin: "" }, { ...S, margin: 95 }, { ...S, parts: { ...S.parts, ssd: { 256: "x" } } }]) assert.equal(readSettings(bad), null);
});
test("a long list stays quick", () => {
  const t0 = performance.now();
  judgeList(Array(400).fill("T14 Gen 2 i5-1145G7 16GB 256GB $300").join("\n"), SHOP, S);
  assert.ok(performance.now() - t0 < 1000);
});

// A small real .xlsx: a zip with two deflated files.
function zip(files) {
  const body = [], dir = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = Buffer.from(name), d = deflateRawSync(Buffer.from(text)), h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(d.length, 18); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(d.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    body.push(h, n, d); dir.push(c, n); at += 30 + n.length + d.length;
  }
  const e = Buffer.alloc(22), d = Buffer.concat(dir);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(Object.keys(files).length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16);
  const b = Buffer.concat([...body, d, e]);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
}
test("an Excel file becomes rows", async () => {
  const t = await sheetText(zip({
    "xl/sharedStrings.xml": "<sst><si><t>Model</t></si><si><t>Qty</t></si><si><r><t>T14 Gen 2 </t></r><r><t>i5 &amp; 16GB 256GB</t></r></si></sst>",
    "xl/worksheets/sheet1.xml": '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"/><c r="C2"><v>4</v></c></row></sheetData></worksheet>',
  }));
  assert.equal(t, "Model\t\tQty\nT14 Gen 2 i5 & 16GB 256GB\t\t4");
  assert.equal(judgeList(t, SHOP, S).results[0].qty, 4);
});

const KEY = "b".repeat(43), SITE = "https://torontogadgets.com", sql = new DatabaseSync(":memory:");
const DB = { prepare: (q) => { const wrap = (a) => ({ bind: (...b) => wrap(b), run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }), first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }) }); return wrap([]); } };
globalThis.caches = { default: { match: async () => new Response(JSON.stringify({ updatedAt: new Date().toISOString(), items: SHOP })), put: async () => {} } };
const built = await build({ entryPoints: ["worker/index.ts"], bundle: true, format: "esm", platform: "node", write: false, logLevel: "error" });
const worker = (await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString("base64")}`)).default;
const api = async (body, key = KEY) => { const r = await worker.fetch(new Request(`${SITE}/api/buying`, { headers: { "x-tg-key": key }, ...(body ? { method: "POST", body: JSON.stringify(body) } : {}) }), { DB, SQUARE_ACCESS_TOKEN: "test" }, { waitUntil: () => {} }); return { status: r.status, ...(await r.json()) }; };

test("the page needs its own key, keeps the settings and never answers without them", async () => {
  assert.equal((await api()).status, 401);
  sql.prepare("INSERT INTO ref_settings VALUES ('buying_key', ?)").run(createHash("sha256").update(KEY).digest("hex"));
  sql.prepare("INSERT INTO ref_settings VALUES ('admin_key', ?)").run(createHash("sha256").update("a".repeat(43)).digest("hex"));
  assert.equal((await api(null, "a".repeat(43))).status, 401); // the partner page's key doesn't open this one
  assert.equal((await api({ text: "T14 Gen 2" })).status, 400);
  assert.equal((await api({ settings: { ...S, margin: 99 } })).status, 400);
  const r = await api({ text: "T14 Gen 2 i5 16GB 256GB $300", settings: S });
  assert.deepEqual([r.status, r.results[0].max, r.results[0].verdict, r.totals.max], [200, 37500, "buy", 37500]);
  assert.equal((await api()).settings.margin, 20);
});
