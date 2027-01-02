import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BULK_STEPS, allowedFor, buildQuote, bulkPercent, fillFromStock, printable, readQuoteAddress } from '../shop/quote.mjs';
const { items } = JSON.parse(readFileSync(new URL('../app/data/shop.json', import.meta.url)));
const shop = [
  { sku: 'A', name: 'Laptop A', specs: ['16 GB RAM'], condition: 'Tested & used (Excellent)', category: 'Business laptops', price: 59900, stock: 2 },
  { sku: 'B', name: 'Laptop B', specs: ['32 GB RAM'], condition: 'New', category: 'Business laptops', price: 100000, stock: 1 },
  { sku: 'C', name: 'Mouse', specs: [], condition: 'New', category: 'Keyboards & mice', price: 2000, stock: 9 },
];
test('address: type, quantity and items, with safe fallbacks', () => {
  assert.deepEqual(readQuoteAddress('?type=nonprofit&qty=10&items=tg-027:5,TG-034&org=My%20Org'), { type: 'nonprofit', qty: 10, items: [{ sku: 'TG-027', qty: 5 }, { sku: 'TG-034', qty: 10 }], org: 'My Org' });
  assert.deepEqual(readQuoteAddress('?type=constructor&qty=-4&items=,,<x>:2'), { type: 'office', qty: 1, items: [], org: '' });
  assert.equal(readQuoteAddress('?qty=99999').qty, 500);
});
test('pickup quote: 13% tax on its own, firm when all in stock', () => {
  const q = buildQuote([{ sku: 'A', qty: 2 }, { sku: 'C', qty: 1 }], shop);
  assert.deepEqual([q.goods, q.shipping, q.beforeTax, q.tax, q.total, q.firm], [121800, 0, 121800, 15834, 137634, true]);
});
test('more than we have becomes an estimate; shipping and tax follow the province', () => {
  const q = buildQuote([{ sku: 'A', qty: 5 }], shop, 'AB');
  assert.deepEqual([q.firm, q.toFind, q.shipping, q.taxLabel], [false, 3, 17500, 'GST (5%)']);
  assert.equal(q.total, Math.round((59900 * 5 + 17500) * 1.05));
});
test('unknown items are reported, not priced', () => assert.deepEqual(buildQuote([{ sku: 'Z', qty: 1 }], shop).missing, ['Z']));
test('no bulk discount until the owner sets one; the best step wins when set', () => {
  assert.deepEqual(BULK_STEPS, []);
  const steps = [{ from: 3, percent: 5 }, { from: 10, percent: 8 }];
  assert.deepEqual([bulkPercent(2, steps), bulkPercent(3, steps), bulkPercent(40, steps)], [0, 5, 8]);
  assert.equal(buildQuote([{ sku: 'A', qty: 3 }, { sku: 'C', qty: 1 }], shop, '', steps).discount, 8985);
});
test('fill from stock never offers more than we have', () => {
  for (const l of fillFromStock(items, 200)) assert.ok(l.qty <= items.find((i) => i.sku === l.sku).stock);
  assert.deepEqual(fillFromStock(shop, 9), [{ sku: 'A', qty: 2 }, { sku: 'B', qty: 1 }]);
  assert.deepEqual(fillFromStock(shop, 9, 0, true), [{ sku: 'B', qty: 1 }]);
});
test('student quotes: new items only, doubtful ones left out', () => {
  const ok = items.filter((i) => allowedFor('student', i));
  assert.ok(ok.length && ok.every((i) => i.condition === 'New' && !['TG-020', 'TG-022', 'TG-023'].includes(i.sku)));
  assert.equal(items.filter((i) => allowedFor('office', i)).length, items.length);
});
test('names the PDF font can print', () => { assert.ok(printable("L'Œuvre Léger – Café")); assert.ok(!printable('東京')); });
