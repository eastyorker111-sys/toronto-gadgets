// Runs the real Worker (bundled) against an in-memory database and a pretend Square.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { build } from "esbuild";
import { counts, itemsCents, normRef, orderRef, payCents } from "../shop/refs.mjs";

test("codes are cleaned or refused", () => {
  assert.equal(normRef("  Sam Khan IT "), "sam-khan-it");
  assert.equal(normRef("José's Réparations"), "joses-reparations");
  for (const bad of ["", "ab", null, "x".repeat(31), "<>"]) assert.equal(normRef(bad), "");
});
test("thank-you amounts", () => {
  const sale = { items: 60000, total: 70000, refunded: 0 };
  assert.equal(payCents(null, sale), null);
  assert.equal(payCents({ kind: "fixed", value: 20 }, sale), 2000);
  assert.equal(payCents({ kind: "percent", value: 2.5 }, sale), 1500);
  assert.equal(payCents({ kind: "fixed", value: 20 }, { ...sale, refunded: 70000 }), 0);
  assert.equal(counts({ total: 70000, refunded: 5000 }), true);
});
test("the payment note is the spare copy of the code", () => {
  assert.equal(orderRef({ tenders: [{ note: "Website order: Pickup | Jo | Ref sam-it" }] }), "sam-it");
  assert.equal(orderRef({ tenders: [{ note: "Website order: Pickup | Jo" }] }), "");
});

const KEY = "k".repeat(43), SITE = "https://torontogadgets.com", mail = [], calls = [];
const sql = new DatabaseSync(":memory:");
const DB = { prepare: (q) => { const wrap = (a) => ({ bind: (...b) => wrap(b), run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }), first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }) }); return wrap([]); } };
const env = { DB, SQUARE_ACCESS_TOKEN: "test", ORDER_NOTIFY_TO: "shop@test.ca", ORDER_EMAIL: { send: async (m) => mail.push(m) }, SHOP_SITE_ORIGIN: SITE };
const LOC = "4YZBJZ6EVX673";
let sent, order, refunded = 0;
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
globalThis.fetch = async (url, init) => {
  const path = String(url).replace("https://connect.squareup.com/v2", ""), body = init?.body ? JSON.parse(init.body) : null;
  calls.push(path);
  const reply = (d) => new Response(JSON.stringify(d));
  if (path === "/catalog/search") return reply(body.object_types[0] === "ITEM" ? { objects: [{ type: "ITEM", id: "I1", present_at_all_locations: true, item_data: { name: "ThinkPad T14", variations: [{ type: "ITEM_VARIATION", id: "V1", present_at_all_locations: true, item_variation_data: { name: "New", sku: "TG-1", price_money: { amount: 60000, currency: "CAD" } } }] } }] } : {});
  if (path === "/inventory/counts/batch-retrieve") return reply({ counts: [{ catalog_object_id: "V1", quantity: "3" }] });
  if (path === "/online-checkout/payment-links") { sent = body; return reply({ payment_link: { url: "https://square.link/x" } }); }
  if (path.startsWith("/orders/")) return reply({ order });
  if (path.startsWith("/payments/")) return reply({ payment: { receipt_number: "PAY1", refunded_money: { amount: refunded } } });
  throw new Error(`unexpected ${path}`);
};
const out = await build({ entryPoints: ["worker/index.ts"], bundle: true, format: "esm", platform: "node", write: false, logLevel: "error" });
const worker = (await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`)).default;
const api = async (path, body, headers = {}) => {
  const text = body && JSON.stringify(body);
  const r = await worker.fetch(new Request(SITE + path, body ? { method: "POST", body: text, headers: { origin: SITE, "content-length": String(text.length), ...headers } } : { headers }), env, { waitUntil: (p) => p });
  return { status: r.status, ...(await r.json()) };
};
const admin = (body) => api("/api/ref/admin", body, { "x-tg-key": KEY });
const buy = (ref) => api("/api/shop/checkout", { method: "pickup", customer: { firstName: "Jo", lastName: "Roy", email: "jo@shopper.ca", phone: "4165550123" }, lines: [{ variationId: "V1", quantity: 1 }], ref });

test("the count page needs the private key", async () => {
  assert.equal((await admin()).status, 401); // no key set up yet
  sql.prepare("INSERT INTO ref_settings VALUES ('admin_key', ?)").run(createHash("sha256").update(KEY).digest("hex"));
  assert.equal((await api("/api/ref/admin")).status, 401);
  assert.equal((await api("/api/ref/admin", null, { "x-tg-key": "z".repeat(43) })).status, 401);
  assert.equal((await admin()).status, 200);
});
test("a new link works, a taken or unknown one does not", async () => {
  assert.equal((await admin({ action: "add", name: "Sam Khan" })).links[0].code, "sam-khan");
  assert.equal((await admin({ action: "add", name: "Sam Khan" })).status, 409);
  const ok = await api("/api/ref/check?code=Sam-Khan");
  assert.deepEqual([ok.ok, ok.kind, ok.name], [true, "partner", undefined]);
  assert.equal((await api("/api/ref/check?code=producthunt")).ok, false);
});
test("checkout marks the order, and only for a real code", async () => {
  assert.equal((await buy("nobody")).status, 200);
  assert.equal(sent.order.metadata.tg_ref, undefined);
  assert.ok(!sent.payment_note.includes("Ref"));
  assert.ok((await buy("sam-khan")).url);
  assert.equal(sent.order.metadata.tg_ref, "sam-khan");
  assert.match(sent.payment_note, / \| Ref sam-khan$/);
});
test("a paid order is counted once, without shopper details", async () => {
  order = { id: "ORDER_123456", location_id: LOC, state: "OPEN", source: { name: "Toronto Gadgets website" }, created_at: "2027-01-02T01:00:00Z", updated_at: new Date().toISOString(), metadata: sent.order.metadata, net_amount_due_money: { amount: 0 }, total_money: { amount: 67800 }, total_tax_money: { amount: 7800 }, tenders: [{ payment_id: "PAY123" }],
    line_items: [{ name: "ThinkPad T14", quantity: "1", catalog_object_id: "V1", total_money: { amount: 67800 }, total_tax_money: { amount: 7800 } }, { name: "Shipping", quantity: "1", total_money: { amount: 2000 } }] };
  assert.equal(itemsCents(order), 60000);
  for (let i = 0; i < 2; i++) { await api("/api/shop/order?orderId=ORDER_123456"); await new Promise((r) => setTimeout(r, 20)); }
  const { sales } = await admin();
  assert.equal(sales.length, 1);
  assert.deepEqual([sales[0].code, sales[0].items, sales[0].refunded], ["sam-khan", 60000, 0]);
  assert.ok(!/jo@|Roy|416/.test(JSON.stringify(sales)));
  assert.equal(mail.length, 1);
  assert.match(mail[0].text, /Came through the link of: Sam Khan \(sam-khan\)/);
});
test("refunds, paid ticks and the amount setting show up", async () => {
  refunded = 67800;
  assert.equal(counts((await admin()).sales[0]), false);
  assert.equal((await admin({ action: "paid", order: "ORDER_123456", on: true })).sales[0].paid_out, 1);
  assert.deepEqual((await admin({ action: "pay", kind: "percent", value: 3 })).pay, { kind: "percent", value: 3 });
  assert.equal((await admin({ action: "pay", kind: "percent", value: 300 })).status, 400);
  assert.equal((await admin({ action: "pay", kind: "fixed", value: 0 })).pay, null);
});
test("a link that is switched off stops marking orders", async () => {
  await admin({ action: "active", code: "sam-khan", on: false });
  await buy("sam-khan");
  assert.equal(sent.order.metadata.tg_ref, undefined);
});
test("checkout still opens if the link tables are missing", async () => {
  sql.exec("DROP TABLE ref_links");
  assert.ok((await buy("sam-khan")).url);
});
test("asking for a link emails the shop", async () => {
  mail.length = 0;
  assert.equal((await api("/api/partner", { name: "Ana PC Help", type: "IT help", contact: "nope" })).status, 400);
  assert.equal((await api("/api/partner", { name: "Ana PC Help", type: "IT help", contact: "ana@pc.ca" })).ok, true);
  assert.equal(mail[0].replyTo.email, "ana@pc.ca");
  assert.match(mail[0].text, /count#add=Ana%20PC%20Help/);
});

// Group store links (worker/groups.ts) on the same pretend shop.
const ship = (ref, benefit, province = "ON") => api("/api/shop/checkout", { method: "ship", customer: { firstName: "Jo", lastName: "Roy", email: "jo@shopper.ca", phone: "4165550123", address: "1 Main St", noUnit: true, city: "Toronto", province, postal: province === "ON" ? "M4C 1A1" : "V5K 0A1" }, lines: [{ variationId: "V1", quantity: 1 }], ref, benefit });
const delivery = () => sent.order.line_items.find((l) => l.base_price_money)?.base_price_money.amount ?? 0;
test("a group link shows its name, marks the order and starts with free delivery in Ontario and Quebec", async () => {
  assert.equal((await admin({ action: "add", kind: "group", name: "Acme staff" })).links.find((l) => l.code === "acme-staff").kind, "group");
  const c = await api("/api/ref/check?code=acme-staff");
  assert.deepEqual([c.name, c.benefit], ["Acme staff", "free-near"]);
  assert.ok((await ship("acme-staff", "free-near")).url);
  assert.equal(sent.order.metadata.tg_ref, "acme-staff");
  assert.equal(delivery(), 0);
});
test("the owner's benefit changes delivery, and a cart can't claim one by itself", async () => {
  assert.equal((await admin({ action: "benefit", code: "acme-staff", benefit: "none" })).benefits["acme-staff"], "none");
  sent = null;
  const cheat = await ship("acme-staff", "free-ship");
  assert.deepEqual([cheat.status, cheat.benefit, sent], [409, "none", null]);
  assert.equal((await ship("", "free-ship")).status, 409);
  assert.equal((await admin({ action: "benefit", code: "acme-staff", benefit: "free-near" })).benefits["acme-staff"], "free-near");
  assert.ok((await ship("acme-staff", "free-near")).url);
  assert.equal(delivery(), 0);
  assert.ok((await ship("acme-staff", "free-near", "BC")).url);
  assert.ok(delivery() > 0);
  assert.equal((await admin({ action: "benefit", code: "acme-staff", benefit: "none" })).benefits["acme-staff"], "none");
  assert.ok((await ship("acme-staff", "none")).url);
  assert.ok(delivery() > 0);
});
test("a partner link can't be given a group benefit", async () => {
  await admin({ action: "add", name: "Lee Repairs" });
  assert.equal((await admin({ action: "benefit", code: "lee-repairs", benefit: "free-ship" })).benefits["lee-repairs"], undefined);
});
