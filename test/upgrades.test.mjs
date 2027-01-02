import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PRICES, GENERAL, possible, pickUpgrades, upgradesFor, upgradeLineName } from '../shop/upgrades.mjs';
import { readSpecs } from '../shop/specs.mjs';

const items = JSON.parse(fs.readFileSync(new URL('../app/data/shop.json', import.meta.url))).items;
const fake = (name, specs, o = {}) => ({ name, specs, sku: 'T-1', category: 'Business laptops', condition: 'Tested & used (Good)', price: 50000, ...o });

test('only computers with a price from Nabil offer an upgrade', () => {
  assert.deepEqual(GENERAL, { ssd: {}, ram: {} });
  const on = items.filter((i) => { const u = upgradesFor(i); return u.ram.length + u.ssd.length; }).map((i) => i.sku).sort();
  assert.ok(on.every((s) => PRICES[s]), on.join());
});
test('an offered upgrade is always bigger than what the computer has', () => {
  for (const i of items) { const s = readSpecs(i), u = upgradesFor(i); for (const x of u.ssd) assert.ok(x.size > s.storage); for (const x of u.ram) assert.ok(x.size > s.ram); }
});
test('soldered memory, sealed boxes and unknown models offer nothing that cannot be done', () => {
  assert.deepEqual(possible(fake('Lenovo ThinkPad X13 Gen 5', ['16 GB RAM', '512 GB SSD'])), { ram: [], ssd: [1024, 2048] });
  assert.deepEqual(possible(fake('Microsoft Surface Laptop 4', ['16 GB RAM', '256 GB SSD'])), { ram: [], ssd: [512, 1024] });
  assert.deepEqual(possible(fake('Dell Precision 5570', ['16 GB RAM', '256 GB SSD'], { condition: 'New' })), { ram: [], ssd: [] });
  assert.deepEqual(possible(fake('Mystery Book 9', ['16 GB RAM', '256 GB SSD'])), { ram: [], ssd: [] });
  assert.deepEqual(possible(fake('Lenovo ThinkPad T14 Gen 2', ['256 GB SSD'])).ram, []);
});
test('memory on sticks goes up to the maker’s limit; part-soldered 16 GB waits for a check', () => {
  assert.deepEqual(possible(fake('Dell Latitude 5420', ['16 GB RAM', '1 TB SSD'])), { ram: [32, 64], ssd: [2048] });
  assert.deepEqual(possible(fake('HP EliteBook 850 G6', ['16 GB RAM', '256 GB SSD'])).ram, [32]);
  assert.deepEqual(possible(fake('Lenovo ThinkPad T14 Gen 2', ['16 GB RAM', '256 GB SSD'])).ram, []);
  assert.deepEqual(possible(fake('Lenovo ThinkPad T14 Gen 2', ['32 GB RAM', '256 GB SSD'])).ram, [48]);
});
test('memory and storage prices add up, and a general price works once given', () => {
  GENERAL.ssd['256>1024'] = 100; GENERAL.ram['16>32'] = 23; // test-only numbers
  try {
    const p = fake('Dell Latitude 5420', ['16 GB RAM', '256 GB SSD']);
    assert.deepEqual([pickUpgrades(p, ['ram-32', 'ssd-1024']).price, pickUpgrades(p, ['ram-32']).price, pickUpgrades(p, []).price], [123, 23, 0]);
    GENERAL.ssd['256>512'] = 50;
    assert.equal(pickUpgrades(p, ['ssd-512', 'ssd-1024']).missing, true);
  } finally { GENERAL.ssd = {}; GENERAL.ram = {}; }
});
test('made-up, unpriced or stale choices are refused, never given free', () => {
  const p = fake('Lenovo ThinkPad X1 Yoga Gen 6', ['32 GB RAM', '512 GB SSD'], { sku: 'TG-028' });
  for (const bad of [['ssd-9999'], ['ram-64'], ['ssd-2048'], ['ssd-1024', 'x']]) assert.deepEqual(pickUpgrades(p, bad), { list: [], price: 0, missing: true });
  assert.equal(pickUpgrades(undefined, ['ssd-1024']).missing, true);
  assert.equal(pickUpgrades(p, 'ssd-1024').missing, false); // not a list: ignored, no upgrade, no charge
  assert.equal(pickUpgrades(p, 'ssd-1024').list.length, 0);
});
test('the order line says what to fit and where', () => {
  const p = fake('Lenovo ThinkPad X1 Yoga Gen 6', ['32 GB RAM', '512 GB SSD'], { sku: 'TG-028' });
  const u = pickUpgrades(p, ['ssd-1024']);
  assert.equal(u.price, 15000);
  assert.equal(upgradeLineName(p, u.list[0]), 'Upgrade: 1 TB SSD instead of 512 GB, fitted in Lenovo ThinkPad X1 Yoga Gen 6 (TG-028)');
});
