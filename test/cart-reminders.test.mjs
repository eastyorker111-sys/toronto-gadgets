// Runs the real Worker code against an in-memory SQLite database and a pretend Square.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { build } from 'esbuild';

const out = await build({ entryPoints: ['worker/cart-reminders.ts'], bundle: true, format: 'esm', platform: 'node', write: false });
const { handleCartReminders, sweepCartReminders } = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

const LAPTOP = 'LAPTOPVARIATION1', MOUSE = 'MOUSEVARIATION01', SITE = 'https://torontogadgets.com';
let sql, env, square;
function setup() {
  sql = new DatabaseSync(':memory:');
  const stmt = (q, a = []) => ({ bind: (...b) => stmt(q, b), run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }), first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }) });
  env = { DB: { prepare: (q) => stmt(q) }, SQUARE_ACCESS_TOKEN: 'x', SHOP_SITE_ORIGIN: SITE };
  square = { stock: { [LAPTOP]: 1, [MOUSE]: 5 }, orders: [], down: false };
}
const LOC = '4YZBJZ6EVX673';
const item = (id, name, amount, variation) => ({ type: 'ITEM', id: 'I' + id, present_at_all_locations: true, item_data: { name, variations: [{ id, present_at_all_locations: true, item_variation_data: { name: variation, sku: 'T', price_money: { amount, currency: 'CAD' } } }] } });
globalThis.fetch = async (url) => {
  if (square.down) return new Response('{}', { status: 500 });
  if (url.includes('/catalog/search')) return Response.json({ objects: [item(LAPTOP, 'ThinkPad <T14>', 89900, 'Tested & used (Good)'), item(MOUSE, 'Mouse', 2999, 'New')] });
  if (url.includes('/inventory/')) return Response.json({ counts: Object.entries(square.stock).map(([catalog_object_id, quantity]) => ({ catalog_object_id, quantity: String(quantity) })) });
  if (url.includes('/orders/search')) return Response.json({ orders: square.orders });
  throw new Error(url);
};
const call = async (method, path, body, headers = {}) => {
  const url = new URL(SITE + path);
  return handleCartReminders(new Request(url, { method, headers: { origin: SITE, 'cf-connecting-ip': '1.1.1.1', ...headers }, body: body && JSON.stringify(body) }), env, url);
};
const lines = [{ variationId: LAPTOP, quantity: 1 }, { variationId: MOUSE, quantity: 2 }];
const save = async (body) => (await call('POST', '/api/shop/cart-reminder', { on: true, lines, ...body })).json();
const mail = async (key = 'secret') => (await call('POST', '/api/shop/cart-mail', {}, { authorization: `Bearer ${key}` })).json();
const age = (hours) => { const t = new Date(Date.now() - hours * 3600_000).toISOString(); sql.prepare("UPDATE cart_reminders SET updated_at = ?, consent_at = ? WHERE state = 'waiting'").run(t, t); };
const paidOrder = (metadata) => ({ id: 'O1', location_id: LOC, source: { name: 'Toronto Gadgets website' }, state: 'OPEN', tenders: [{ payment_id: 'p' }], net_amount_due_money: { amount: 0 }, updated_at: new Date().toISOString(), metadata });
async function ready() { setup(); await sweepCartReminders(env); sql.prepare('INSERT INTO site_keys VALUES (?, ?)').run('cart-mailer', createHash('sha256').update('secret').digest('hex')); }

test('nothing is collected until the mail script is connected', async () => {
  setup();
  assert.equal((await call('POST', '/api/shop/cart-reminder', { on: true, email: 'a@b.ca', lines })).status, 503);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM cart_reminders').get().n, 0);
});
test('one email, after 3 quiet hours, with consent recorded', async () => {
  await ready();
  const { token } = await save({ email: 'A@b.ca' });
  assert.match(token, /^[a-f0-9]{32}$/);
  assert.match(sql.prepare('SELECT consent FROM cart_reminders').get().consent, /Toronto Gadgets, .*unsubscribe/i);
  assert.equal((await mail()).mail, null);
  age(4);
  assert.deepEqual(await mail('wrong'), { error: 'Unauthorized' });
  const m = (await mail()).mail;
  assert.equal(m.to, 'a@b.ca');
  for (const part of [m.text, m.html]) for (const need of ['ThinkPad', '$899', '$59.98', `saved=${token}`, `unsubscribe?t=${token}`, 'Thorncliffe', 'info@torontogadgets.com']) assert.ok(part.includes(need), need);
  assert.ok(!m.html.includes('<T14>'));
  assert.equal((await mail()).mail, null);
  assert.deepEqual(await (await call('GET', `/api/shop/saved-cart?t=${token}`)).json(), { lines });
  assert.equal((await save({ token })).on, false); // finished: the box unticks
});
test('changing the cart keeps one reminder and restarts the wait', async () => {
  await ready();
  const { token } = await save({ email: 'a@b.ca' });
  age(4);
  assert.equal((await save({ token, lines: [lines[1]] })).token, token);
  assert.equal((await mail()).mail, null);
  age(4);
  assert.ok(!(await mail()).mail.text.includes('ThinkPad'));
});
test('unticking, emptying the cart or no email means no reminder', async () => {
  await ready();
  for (const off of [{ on: false }, { lines: [] }]) {
    const { token } = await save({ email: 'a@b.ca' });
    await save({ token, ...off });
    age(4);
    assert.equal((await mail()).mail, null);
  }
  assert.equal((await save({})).on, false);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM cart_reminders').get().n, 0);
});
test('buyers who paid are never emailed, matched by cart or by email', async () => {
  for (const meta of [(t) => ({ tg_method: 'x', tg_cart: t, tg_email: 'other@b.ca' }), () => ({ tg_method: 'x', tg_email: 'A@b.ca' })]) {
    await ready();
    const { token } = await save({ email: 'a@b.ca' });
    age(4);
    square.orders = [paidOrder(meta(token))];
    assert.equal((await mail()).mail, null);
    assert.equal(sql.prepare('SELECT state FROM cart_reminders').get().state, 'paid');
  }
});
test('an unpaid order does not count as paid', async () => {
  await ready();
  await save({ email: 'a@b.ca' }); age(4);
  square.orders = [{ ...paidOrder({ tg_method: 'x', tg_email: 'a@b.ca' }), tenders: [], net_amount_due_money: { amount: 100 } }];
  assert.ok((await mail()).mail);
});
test('sold-out items are left out; nothing left means no email', async () => {
  await ready();
  square.stock[LAPTOP] = 0; square.stock[MOUSE] = 1;
  await save({ email: 'a@b.ca' }); age(4);
  const m = (await mail()).mail;
  assert.ok(!m.text.includes('ThinkPad') && m.text.includes('$29.99'));
  await ready();
  square.stock = {};
  await save({ email: 'a@b.ca' }); age(4);
  assert.equal((await mail()).mail, null);
});
test('Square being down sends nothing and keeps the reminder for later', async () => {
  await ready();
  await save({ email: 'a@b.ca' }); age(4);
  square.down = true;
  await assert.rejects(mail());
  square.down = false;
  assert.ok((await mail()).mail);
});
test('unsubscribe needs a press, then blocks that address for good', async () => {
  await ready();
  const { token } = await save({ email: 'a@b.ca' }); age(4); await mail();
  const page = await call('GET', `/api/shop/unsubscribe?t=${token}`);
  assert.match(await page.text(), /<button>Unsubscribe/);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM cart_reminder_optouts').get().n, 0);
  assert.equal((await call('POST', `/api/shop/unsubscribe?t=${token}`)).status, 200);
  sql.prepare("UPDATE cart_reminders SET done_at = '2020-01-01'").run();
  await save({ email: 'a@b.ca' }); age(4);
  assert.equal((await mail()).mail, null);
});
test('at most one reminder a week, and old ones expire', async () => {
  await ready();
  await save({ email: 'a@b.ca' }); age(4); assert.ok((await mail()).mail);
  await save({ email: 'a@b.ca' }); age(4); assert.equal((await mail()).mail, null);
  await save({ email: 'c@b.ca' }); age(80); assert.equal((await mail()).mail, null);
  await sweepCartReminders(env);
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM cart_reminders WHERE email = 'c@b.ca'").get().n, 0);
});
test('other sites and floods are refused', async () => {
  await ready();
  assert.equal((await call('POST', '/api/shop/cart-reminder', { on: true, email: 'a@b.ca', lines }, { origin: 'https://evil.example' })).status, 403);
  for (let i = 0; i < 10; i++) await save({ email: `a${i}@b.ca` });
  assert.equal((await save({ email: 'x@b.ca' })).error, 'Too many requests today.');
});
