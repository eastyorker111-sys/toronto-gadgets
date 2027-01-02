import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GIFT, giftRunning, giftFor, giftWith, giftProblems, promotionsFeed } from '../shop/gift.mjs';

const { items } = JSON.parse(readFileSync('app/data/shop.json', 'utf8'));
const day = 86400_000, now = Date.parse('2027-02-01T12:00:00-05:00');
const gift = { ...GIFT, on: true, id: 'T1', sku: 'G', title: 'Free phone grip with this laptop', label: 'phone grip', starts: '2027-01-10T00:00:00-05:00', ends: '2027-04-10T00:00:00-04:00' };
const laptop = { variationId: 'L', sku: 'L1', category: 'Business laptops', price: 60000, stock: 1 };
const mouse = { variationId: 'M', sku: 'M1', category: 'Keyboards & mice', price: 2500, stock: 5 };
const grip = (stock) => ({ variationId: 'G', sku: 'G', category: 'Phone accessories', price: 699, stock });
const line = (variationId, quantity = 1) => ({ variationId, quantity });
const at = (lines, stock = 9, g = gift, t = now) => giftFor(lines, [laptop, mouse, grip(stock)], g, t)?.sku ?? null;

test('the committed offer is off, or complete enough for Google', () => {
  if (!GIFT.on) { assert.equal(giftRunning(), false); assert.equal(promotionsFeed(items), ''); }
  else assert.deepEqual(giftProblems(GIFT, items), []);
});
test('a laptop brings one gift, other items do not', () => {
  assert.equal(at([line('L')]), 'G');
  assert.equal(at([line('M')]), null);
  assert.equal(at([]), null);
  assert.equal(at([line('L')], 9, { ...gift, minPrice: 100000 }), null);
});
test('no gift when off, outside the dates or out of stock', () => {
  assert.equal(at([line('L')], 9, { ...gift, on: false }), null);
  assert.equal(at([line('L')], 9, gift, Date.parse(gift.starts) - 1), null);
  assert.equal(at([line('L')], 9, gift, Date.parse(gift.ends)), null);
  assert.equal(at([line('L')], 0), null);
  assert.equal(at([line('L'), line('G', 2)], 2), null);
  assert.equal(at([line('L'), line('G', 2)], 3), 'G');
  assert.equal(giftWith({ ...laptop, stock: 0 }, [laptop, grip(9)], gift, now), null);
});
test('the Google file names only products that get the gift, and closes when gifts run low', () => {
  const xml = promotionsFeed([laptop, mouse], [laptop, mouse, grip(9)], gift, now);
  assert.deepEqual([...xml.matchAll(/<g:item_id>(.*?)</g)].map((m) => m[1]), ['L1']);
  assert.match(xml, /2027-01-10T05:00:00\+00:00\/2027-04-10T04:00:00\+00:00/);
  const low = promotionsFeed([laptop], [laptop, grip(2)], gift, now);
  assert.match(low, /\/2027-02-01T17:00:00\+00:00</);
});
test('offers Google would refuse stop the build', () => {
  const bad = (x) => () => promotionsFeed([laptop], [laptop, grip(9)], { ...gift, ...x }, now);
  assert.throws(bad({ title: 'Free gift with purchase' }), /name the gift/);
  assert.throws(bad({ title: 'x'.repeat(61) }), /60/);
  assert.throws(bad({ ends: new Date(Date.parse(gift.starts) + 184 * day).toISOString() }), /183/);
  assert.throws(bad({ sku: 'nope' }), /no product with SKU/);
});
