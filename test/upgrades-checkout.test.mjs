// Runs the real checkout Worker against a pretend Square and reads the payment link it would ask for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { taxFor, taxCents } from '../shop/tax.mjs';
import { shippingFee } from '../shop/shipping.mjs';

const out = await build({ entryPoints: [new URL('../worker/shop.ts', import.meta.url).pathname], bundle: true, write: false, format: 'esm', platform: 'node' });
const { handleShop } = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

const LOC = '4YZBJZ6EVX673';
const item = (id, sku, name, desc, price) => ({ type: 'ITEM', id: `I-${id}`, present_at_all_locations: true, item_data: { name, description_plaintext: desc, categories: [{ id: 'CAT' }], variations: [{ id, present_at_all_locations: true, item_variation_data: { name: 'Tested & used (Good)', sku, price_money: { amount: price, currency: 'CAD' } } }] } });
const catalog = { objects: [item('YOGA', 'TG-028', 'Lenovo ThinkPad X1 Yoga Gen 6', 'i5-1145G7, 32 GB RAM, 512 GB SSD', 74900), item('T14', 'TG-034', 'Lenovo ThinkPad T14 Gen 2', 'i5-1145G7, 16 GB RAM, 256 GB SSD, touch', 54900)], related_objects: [{ type: 'CATEGORY', id: 'CAT', category_data: { name: 'Business laptops' } }] };
const discount = { type: 'DISCOUNT', id: 'D', present_at_all_locations: true, discount_data: { name: 'SAM10', discount_type: 'FIXED_PERCENTAGE', percentage: '10' } };
async function checkout(lines, { method = 'pickup', province = 'ON', code = '' } = {}) {
  let sent = null;
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body); let reply;
    if (url.endsWith('/catalog/search')) reply = body.object_types[0] === 'DISCOUNT' ? { objects: [discount] } : catalog;
    else if (url.endsWith('/inventory/counts/batch-retrieve')) reply = { counts: ['YOGA', 'T14', 'G5', 'G6'].map((id) => ({ catalog_object_id: id, quantity: '1' })) };
    else if (url.endsWith('/payment-links')) { sent = body; reply = { payment_link: { url: 'https://square.example/pay' } }; }
    return new Response(JSON.stringify(reply));
  };
  const customer = { firstName: 'Test', lastName: 'Buyer', email: 'test@example.com', phone: '4165550123', address: '1 Main St', unit: '', noUnit: true, city: 'Toronto', province, postal: { ON: 'M5V 2T6', BC: 'V5K 0A1', NS: 'B3H 0A1' }[province] };
  try {
    const r = await handleShop(new Request('https://torontogadgets.com/api/shop/checkout', { method: 'POST', headers: { origin: 'https://torontogadgets.com' }, body: JSON.stringify({ method, customer, lines, code }) }), { SQUARE_ACCESS_TOKEN: 'x' });
    return { status: r.status, body: await r.json(), sent };
  } finally { globalThis.fetch = real; }
}
const yoga = { variationId: 'YOGA', quantity: 1, upgrades: ['ssd-1024'] };
const fixed = (o) => o.line_items.filter((l) => l.base_price_money).map((l) => [l.name, l.base_price_money.amount * Number(l.quantity)]);

test('pickup: the upgrade is its own line at the listed price, and is on the order details', async () => {
  const { status, sent } = await checkout([yoga]);
  assert.equal(status, 200);
  const name = 'Upgrade: 1 TB SSD instead of 512 GB, fitted in Lenovo ThinkPad X1 Yoga Gen 6 (TG-028)';
  assert.deepEqual(sent.order.line_items, [{ catalog_object_id: 'YOGA', quantity: '1' }, { name, quantity: '1', base_price_money: { amount: 15000, currency: 'CAD' } }]);
  assert.equal(sent.order.metadata.tg_upgrades, name);
  assert.ok(sent.payment_note.endsWith(name));
  assert.equal(sent.order.location_id, LOC);
});
test('shipped: one laptop still pays one delivery, and tax is the province’s', async () => {
  for (const [province, rate] of [['ON', '13'], ['BC', '5'], ['NS', '14']]) {
    const { sent } = await checkout([yoga, { variationId: 'T14', quantity: 1 }], { method: 'ship', province });
    const two = shippingFee([{ category: 'Business laptops', quantity: 2 }], province);
    assert.deepEqual(fixed(sent.order).map((l) => l[1]), [15000, two]);
    assert.equal(sent.order.taxes[0].percentage, rate);
  }
});
test('a percent code counts the upgrade too, the same as the cart', async () => {
  const { sent } = await checkout([yoga], { code: 'sam10' });
  assert.equal(sent.order.discounts[0].amount_money.amount, 8990);
  assert.equal(taxCents(89900 - 8990, taxFor('pickup').rate), 10518);
});
test('an upgrade with no price, or one that is made up, stops checkout', async () => {
  for (const l of [{ variationId: 'T14', quantity: 1, upgrades: ['ssd-1024'] }, { ...yoga, upgrades: ['ram-64'] }, { ...yoga, upgrades: ['ssd-1024', 'free'] }]) {
    const { status, body, sent } = await checkout([l]);
    assert.equal(status, 409); assert.equal(sent, null); assert.match(body.error, /isn’t offered any more/);
  }
});
test('a price sent by the browser is ignored; no upgrade means no extra line', async () => {
  const { sent } = await checkout([{ ...yoga, price: 1, upgradePrice: 1 }]);
  assert.equal(fixed(sent.order)[0][1], 15000);
  const plain = await checkout([{ variationId: 'YOGA', quantity: 1 }]);
  assert.equal(plain.sent.order.line_items.length, 1);
  assert.equal(plain.sent.order.metadata.tg_upgrades, undefined);
});
test('16 to 32 GB memory: $250 on a DDR5 laptop, $150 on a DDR4 one', async () => {
  catalog.objects.push(item('G5', 'TG-025', 'Lenovo ThinkPad T14 Gen 5', 'Ultra 5 135U, 16 GB RAM, 256 GB SSD', 126900), item('G6', 'TG-108', 'HP EliteBook 850 G6', 'i5-8365U, 16 GB RAM, 256 GB SSD', 64900));
  for (const [id, cents] of [['G5', 25000], ['G6', 15000]]) {
    const { status, sent } = await checkout([{ variationId: id, quantity: 1, upgrades: ['ram-32'] }]);
    assert.equal(status, 200); assert.equal(fixed(sent.order)[0][1], cents); assert.match(fixed(sent.order)[0][0], /^Upgrade: 32 GB memory instead of 16 GB/);
  }
});
