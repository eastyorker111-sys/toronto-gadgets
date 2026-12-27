import test from "node:test";
import assert from "node:assert/strict";
import { refused, refusedMessage } from "../shop/declined.mjs";

const now = Date.parse("2026-12-27T18:00:00Z");
const pay = (o) => ({ status: "FAILED", order_id: "A", created_at: "2026-12-27T17:00:00Z", ...o });

test("reports each refused order once, after a short wait", () => {
  const list = refused([pay({}), pay({ created_at: "2026-12-27T16:59:00Z" }), pay({ order_id: "B", status: "COMPLETED" }), pay({ order_id: "C", created_at: "2026-12-27T17:55:00Z" }), pay({ order_id: undefined })], now);
  assert.deepEqual(list.map((p) => p.order_id), ["A"]);
});

test("the email escapes what the shopper typed and says to wait for the money", () => {
  const m = refusedMessage({ total_money: { amount: 71820 }, line_items: [{ quantity: "1", name: "Laptop" }] }, pay({}), { name: "<b>Sam</b>", email: "sam@example.com" });
  assert.match(m.subject, /\$718\.20/);
  assert.ok(!m.html.includes("<b>Sam"));
  assert.match(m.text, /Send nothing until you are paid/);
});
