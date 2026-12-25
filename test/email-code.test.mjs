import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { build } from 'esbuild';
const SITE = 'https://torontogadgets.com', MAIL = 'https://mail.test/exec', phone = '416 555 0123';
const out = (await build({ entryPoints: ['worker/email-code.ts'], bundle: true, format: 'esm', platform: 'node', write: false })).outputFiles[0].text;
const mod = await import('data:text/javascript;base64,' + Buffer.from(out).toString('base64'));
let sql, env, mails, mailOk;
test.beforeEach(() => {
  sql = new DatabaseSync(':memory:');
  const st = (q, a = []) => ({ bind: (...b) => st(q, b), run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }), first: async () => sql.prepare(q).get(...a) ?? null });
  env = { DB: { prepare: (q) => st(q) }, SHOP_SITE_ORIGIN: SITE, CODE_MAIL_URL: MAIL };
  mails = []; mailOk = true;
  globalThis.fetch = async (url, init) => { assert.equal(url, MAIL); if (mailOk) mails.push(JSON.parse(init.body)); return Response.json({ ok: mailOk }); };
});
const call = async (path, body, { origin = SITE, ip = '1.1.1.1' } = {}) => {
  const r = await mod.handleEmailCode(new Request(`${SITE}/api/email-code${path}`, { method: 'POST', headers: { origin, 'cf-connecting-ip': ip, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env);
  return { status: r.status, ...(await r.json()) };
};
const send = (email = 'Ann@x.ca', o) => call('', { email, phone }, o);

test('the right code marks that email checked, and only that email', async () => {
  const { id } = await send();
  assert.equal(await mod.emailChecked(env, id, 'ann@x.ca'), false);
  assert.equal((await call('/check', { id, code: mails[0].code })).status, 200);
  assert.equal(await mod.emailChecked(env, id, 'ann@x.ca'), true);
  assert.equal(await mod.emailChecked(env, id, 'bob@x.ca'), false);
  assert.equal(await mod.emailChecked(env, 'a'.repeat(64), 'ann@x.ca'), false);
  assert.ok(!JSON.stringify(sql.prepare('SELECT * FROM email_codes').all()).includes(`"${mails[0].code}"`));
});
test('five wrong tries end a code, and codes expire', async () => {
  const { id } = await send();
  const bad = mails[0].code === '000000' ? '000001' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await call('/check', { id, code: bad })).status, 400);
  assert.match((await call('/check', { id, code: mails[0].code })).error, /expired/);
  assert.equal(await mod.emailChecked(env, id, 'ann@x.ca'), false);
  const two = await send();
  sql.exec("UPDATE email_codes SET created_at = '2020-01-01T00:00:00.000Z'");
  assert.match((await call('/check', { id: two.id, code: mails[1].code })).error, /expired/);
  await mod.sweepEmailCodes(env);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM email_codes').get().n, 0);
});
test('the mail script can confirm a real send once, and nobody can make one up', async () => {
  const { id } = await send();
  const m = mails[0], ask = (b) => call('/issued', b, { origin: '' });
  assert.ok(!('ticket' in (await send('z@x.ca'))));
  assert.equal((await ask({ ...m, email: 'victim@x.ca' })).ok, false);
  assert.equal((await ask({ ...m, code: '999999x' })).ok, false);
  assert.equal((await ask({ ...m, ticket: 'a'.repeat(64) })).ok, false);
  assert.equal((await ask(m)).ok, true);
  assert.equal((await ask(m)).ok, false);
  assert.equal((await call('/check', { id, code: m.code })).status, 200);
});
test('limits per email, per connection and per day', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await send('ann@x.ca', { ip: `2.2.2.${i}` })).status, 200);
  assert.equal((await send('ann@x.ca', { ip: '9.9.9.9' })).status, 429);
  for (let i = 0; i < 10; i++) assert.equal((await send(`p${i}@x.ca`)).status, 200);
  assert.equal((await send('new@x.ca')).status, 429);
  for (let i = 0; i < 60; i++) await send(`q${i}@x.ca`, { ip: `3.3.3.${i}` });
  assert.equal(mails.length, 60);
});
test('refuses other sites, bad details, a failed email, and being switched off', async () => {
  assert.equal((await send('ann@x.ca', { origin: 'https://evil.test' })).status, 403);
  assert.equal((await send('nope')).status, 400);
  assert.equal((await call('', { email: 'ann@x.ca', phone: '12' })).status, 400);
  mailOk = false; assert.equal((await send()).status, 502);
  delete env.CODE_MAIL_URL; assert.equal((await send()).status, 503);
  assert.equal(await mod.emailChecked(env, 'a'.repeat(64), 'ann@x.ca'), false);
});
