import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { build } from 'esbuild';
const ADDRESS = '1 Test Street, Toronto, ON M5V 1A1', SITE = 'https://torontogadgets.com';
const out = (await build({ entryPoints: ['worker/deals.ts'], bundle: true, format: 'esm', platform: 'node', write: false })).outputFiles[0].text;
const load = async (address) => (await import('data:text/javascript;base64,' + Buffer.from(out.replace(/var MAILING_ADDRESS = "[^"]*"/, `var MAILING_ADDRESS = "${address}"`)).toString('base64'))).handleDeals;
const handle = await load(ADDRESS), off = await load('');
let sql, env;
test.beforeEach(() => {
  sql = new DatabaseSync(':memory:');
  const st = (q, a = []) => ({ bind: (...b) => st(q, b), run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }), first: async () => sql.prepare(q).get(...a) ?? null });
  env = { DB: { prepare: (q) => st(q) }, SHOP_SITE_ORIGIN: SITE };
});
const call = (method, path, body, origin = SITE, h = handle) => h(new Request(SITE + path, { method, headers: { origin }, body: body && JSON.stringify(body) }), env);
const sign = async (b) => (await call('POST', '/api/deals', { on: true, email: 'A@b.ca', source: 'cart', ...b })).json();
const rows = () => sql.prepare('SELECT * FROM deal_signups').all();

test('keeps who, when and the exact wording', async () => {
  await sign();
  const [r] = rows();
  assert.equal(r.email, 'a@b.ca');
  assert.ok(r.consent.includes('deals, updates and offers') && r.consent.includes(ADDRESS) && /unsubscribe/i.test(r.consent) && r.consent_at);
});
test('unticking removes it and a changed email replaces it', async () => {
  const { token } = await sign();
  const next = await sign({ token, email: 'c@b.ca' });
  assert.deepEqual(rows().map((r) => r.email), ['c@b.ca']);
  await sign({ token: next.token, on: false });
  assert.equal(rows().length, 0);
});
test('unsubscribe needs a press, covers every sign-up, and can be undone only by ticking again', async () => {
  const { token } = await sign(); await sign({ source: 'request' });
  assert.match(await (await call('GET', `/api/deals/unsubscribe?t=${token}`)).text(), /<button>Unsubscribe/);
  assert.equal(rows().filter((r) => r.stopped_at).length, 0);
  await call('POST', `/api/deals/unsubscribe?t=${token}`);
  assert.equal(rows().filter((r) => !r.stopped_at).length, 0);
  await sign();
  assert.equal(rows().filter((r) => !r.stopped_at).length, 1);
});
test('no address, bad email or another site: nothing is kept', async () => {
  assert.equal((await call('POST', '/api/deals', { on: true, email: 'a@b.ca' }, SITE, off)).status, 503);
  assert.equal((await call('POST', '/api/deals', { on: true, email: 'nope' })).status, 400);
  assert.equal((await call('POST', '/api/deals', { on: true, email: 'a@b.ca' }, 'https://evil.example')).status, 403);
  assert.equal(rows().length, 0);
});
