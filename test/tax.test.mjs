import test from 'node:test';
import assert from 'node:assert/strict';
import { taxFor, taxCents, TAXES } from '../shop/tax.mjs';
import { PROVINCES } from '../shop/customer.mjs';
import { shippingFee, ZONES, zoneOf } from '../shop/shipping.mjs';

test('every province has a tax and exactly one delivery zone', () => {
  assert.deepEqual(Object.keys(TAXES).sort(), [...PROVINCES].sort());
  assert.deepEqual(Object.values(ZONES).flatMap((z) => z.provinces).sort(), [...PROVINCES].sort());
});
test('shipped orders use the destination rate, pickup uses Ontario', () => {
  const want = { ON: 13, NS: 14, NB: 15, NL: 15, PE: 15 };
  for (const p of PROVINCES) assert.equal(taxFor('ship', p).rate, want[p] ?? 5, p);
  assert.equal(taxFor('ship', 'AB').label, 'GST (5%)');
  assert.equal(taxFor('pickup', '').label, 'HST (13%)');
  assert.equal(taxFor('pickup', 'AB').rate, 13);
});
test('cents match what Square works out', () => {
  assert.equal(taxCents(12999 + 3000, 5), 800); // headset to Alberta
  assert.equal(taxCents(2490, 5), 124); // 124.5 goes to the even cent
  assert.equal(taxCents(2590, 5), 130); // 129.5 goes to the even cent
  assert.equal(taxCents(12999 + 3 * 1999 + 2000 - 2500, 13), 2404); // with a $25 code
});
test('delivery fee by zone', () => {
  assert.equal(shippingFee([{ category: 'Audio', quantity: 1 }], 'AB'), 3000);
  assert.equal(shippingFee([{ category: 'Laptops', quantity: 1 }], 'YT'), 4500);
  assert.equal(shippingFee([{ category: 'Laptops', quantity: 1 }], 'NU'), 6000);
  assert.equal(zoneOf('NU'), 'nunavut');
});
