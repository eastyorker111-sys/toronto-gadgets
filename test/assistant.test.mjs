// Our app inside ChatGPT: the answers it gives, and the real Worker speaking the protocol with a pretend Square.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { PROGRAM_SLUGS, card, computersForSoftware, productDetails, searchProducts } from "../shop/assistant.mjs";
import { WIDGET_HTML, WIDGET_URI } from "../shop/assistant-widget.mjs";

const make = (sku, name, category, price, condition, specs, more = {}) => ({ id: sku, sku, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, category, price, currency: "CAD", condition, specs, image: "https://x.test/a.jpg", float: null, photoNote: "", blurb: "", stock: 1, ...more });
const ITEMS = [
  make("1", "Lenovo ThinkPad T14 Gen 2", "Business laptops", 59900, "Tested & used (Excellent)", ["i5-1135G7", "32 GB RAM", "512 GB SSD", "14″ FHD touch"]),
  make("2", "Lenovo ThinkPad P16 Gen 2", "Workstations", 289900, "New", ["i7-13700HX", "32 GB RAM", "1 TB SSD", "RTX 2000 Ada", "16″"]),
  make("3", "Microsoft Surface Laptop 3", "Business laptops", 54900, "Tested & used (Good)", ["i5-1035G7", "8 GB RAM", "256 GB SSD", "13.5″"]),
  make("4", "Lenovo ThinkPad X13 Gen 5", "Business laptops", 104900, "Tested & used (Excellent)", ["Core Ultra 5", "16 GB RAM", "512 GB SSD", "13.3″"], { stock: 0 }),
  make("5", "Belkin USB-C Hub", "Cables & adapters", 4999, "New", ["USB and HDMI ports"]),
  make("6", "Apple iMac 27-inch 5K", "Desktops", 130000, "Tested & used (Good)", ["Core i5", "16 GB RAM", "1 TB SSD", "27″ 5K"]),
];
const ids = (r) => r.products.map((p) => p.name.split(" ").slice(-2).join(" "));

test("search keeps to what was asked", () => {
  assert.deepEqual(ids(searchProducts(ITEMS, { kind: "laptop", max_price: 700 })), ["Laptop 3", "Gen 2"]);
  assert.deepEqual(ids(searchProducts(ITEMS, { query: "thinkpad", min_memory_gb: 32, sort: "price_high" })), ["Gen 2", "Gen 2"]);
  assert.equal(searchProducts(ITEMS, { query: "ThinkPad 32 GB", touch_screen: true }).products[0].price, 599);
  assert.equal(searchProducts(ITEMS, { query: "usb-c hub" }).products[0].name, "Belkin USB-C Hub");
  assert.deepEqual(ids(searchProducts(ITEMS, { query: "used laptop for school under $600" })), ["Laptop 3", "Gen 2"]);
  assert.ok(searchProducts(ITEMS, {}).products.every((p) => p.in_stock), "sold out items stay out");
});
test("nothing that fits is said plainly", () => {
  const r = searchProducts(ITEMS, { query: "thinkpad", max_price: 300 });
  assert.equal(r.exact, false); assert.equal(r.total, 0); assert.ok(r.products.length);
  assert.deepEqual(searchProducts(ITEMS, { query: "macbook pro" }), { exact: false, total: 0, products: [] });
});
test("details: delivery by province, and ids in any form", () => {
  const p = productDetails(ITEMS, { id: "https://torontogadgets.com/shop/lenovo-thinkpad-t14-gen-2?ref=chatgpt", province: "bc" });
  assert.deepEqual([p.delivery.price, p.delivery.province], [35, "BC"]);
  assert.equal(productDetails(ITEMS, { id: "1" }).delivery, null);
  assert.equal(productDetails(ITEMS, { id: "nope" }), null);
});
test("software: only computers that are not below the maker's list", () => {
  const r = computersForSoftware(ITEMS, { program: "solidworks" });
  assert.equal(r.products[0].name, "Lenovo ThinkPad P16 Gen 2"); assert.equal(r.exact, true);
  for (const program of PROGRAM_SLUGS) assert.ok(!computersForSoftware(ITEMS, { program, laptops_only: false }).products.some((p) => /iMac/.test(p.name)));
  const dear = computersForSoftware(ITEMS, { program: "solidworks", max_price: 700 });
  assert.deepEqual([dear.exact, dear.total, dear.products[0].price], [false, 0, 2899], "over budget is shown and said");
  assert.match(dear.products[0].why, /over your budget/);
  assert.equal(computersForSoftware(ITEMS, { program: "x" }), null);
});
test("cards link to our own page with the app's tag", () => assert.equal(card(ITEMS[0]).url, "https://torontogadgets.com/shop/lenovo-thinkpad-t14-gen-2?ref=chatgpt"));
test("the cards page builds from text only and its script is sound", () => {
  assert.ok(!/innerHTML|insertAdjacentHTML|eval\(/.test(WIDGET_HTML));
  new Function(/<script>([\s\S]*)<\/script>/.exec(WIDGET_HTML)[1]);
});

const out = await build({ entryPoints: ["worker/index.ts"], bundle: true, format: "esm", platform: "node", write: false, logLevel: "error" });
const worker = (await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`)).default;
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
let down = false;
globalThis.fetch = async (url) => {
  if (down) return new Response("{}", { status: 500 });
  return new Response(JSON.stringify(String(url).endsWith("/catalog/search")
    ? { objects: [{ type: "ITEM", id: "I1", present_at_all_locations: true, item_data: { name: "ThinkPad T14", variations: [{ type: "ITEM_VARIATION", id: "V1", present_at_all_locations: true, item_variation_data: { name: "New", sku: "TG-1", price_money: { amount: 60000, currency: "CAD" } } }] } }] }
    : { counts: [{ catalog_object_id: "V1", quantity: "3" }] }));
};
const send = (body, method = "POST") => worker.fetch(new Request("https://torontogadgets.com/mcp", { method, ...(method === "POST" ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}) }), { SQUARE_ACCESS_TOKEN: "test", ASSETS: {} }, { waitUntil: (p) => p });
const rpc = async (method, params) => (await send({ jsonrpc: "2.0", id: 1, method, params })).json();

test("the Worker answers ChatGPT", async () => {
  assert.equal((await rpc("initialize", { protocolVersion: "2025-06-18" })).result.protocolVersion, "2025-06-18");
  assert.equal((await send({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
  const { tools } = (await rpc("tools/list")).result;
  for (const t of tools) {
    for (const k of ["readOnlyHint", "destructiveHint", "openWorldHint"]) assert.equal(typeof t.annotations[k], "boolean");
    assert.equal(t.annotations.readOnlyHint, true); assert.equal(t._meta.ui.resourceUri, WIDGET_URI);
  }
  const page = (await rpc("resources/read", { uri: WIDGET_URI })).result.contents[0];
  assert.equal(page.mimeType, "text/html;profile=mcp-app");
  assert.ok((await rpc("resources/read", { uri: "ui://toronto-gadgets/products-v1.html" })).result, "older addresses still work");
  assert.equal((await rpc("resources/read", { uri: "ui://x" })).error.code, -32002);
  const found = (await rpc("tools/call", { name: "search_products", arguments: { query: "T14" } })).result.structuredContent;
  assert.equal(found.products[0].price, 600);
});
test("bad requests and a shop that is down", async () => {
  assert.equal((await send(null, "GET")).status, 405);
  assert.equal((await send("{")).status, 400);
  assert.equal((await send("x".repeat(40_000))).status, 413);
  assert.equal((await rpc("nope")).error.code, -32601);
  assert.equal((await rpc("tools/call", { name: "nope" })).error.code, -32602);
  assert.equal((await rpc("tools/call", { name: "get_product", arguments: { id: "gone" } })).result.isError, true);
  down = true;
  assert.equal((await rpc("tools/call", { name: "search_products", arguments: {} })).result.isError, true);
});
