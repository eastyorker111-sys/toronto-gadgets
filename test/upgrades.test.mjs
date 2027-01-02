import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FITS, PRICES, possible, pickUpgrades, upgradesFor, upgradeLineName } from '../shop/upgrades.mjs';
import { readSpecs } from '../shop/specs.mjs';

const items = JSON.parse(fs.readFileSync(new URL('../app/data/shop.json', import.meta.url))).items;
const fake = (name, specs, o = {}) => ({ name, specs, sku: 'T-1', category: 'Business laptops', condition: 'Tested & used (Good)', price: 50000, ...o });

test('only upgrades with a price from Nabil are on sale', () => {
  const allowed = new Set(['ssd-512:12500', 'ssd-1024:25000', 'ram-32:15000', 'ram-32:25000']);
  for (const i of items) {
    const u = upgradesFor(i);
    for (const x of [...u.ram, ...u.ssd]) assert.ok(allowed.has(`${x.key}:${x.price}`), `${i.sku} ${x.key} ${x.price}`);
    if (u.ram.length) assert.equal(u.ram[0].from, 16);
  }
});
test('16 to 32 GB costs $150 on DDR4 and $250 on DDR5; every model on sticks says which it has', () => {
  for (const f of FITS) if (f.ram.kind === 'slots') assert.match(f.ram.type, /^ddr[45]$/, String(f.match));
  const ram = (name) => upgradesFor(fake(name, ['16 GB RAM', '256 GB SSD'])).ram.map((u) => [u.key, u.price]);
  for (const n of ['HP EliteBook 850 G6', 'Dell Latitude 5420', 'Lenovo ThinkPad P1 Gen 4']) assert.deepEqual(ram(n), [['ram-32', 15000]], n);
  for (const n of ['Lenovo ThinkPad T14 Gen 5', 'Dell Precision 3580', 'HP EliteBook 860 G9', 'Lenovo ThinkPad P1 Gen 5']) assert.deepEqual(ram(n), [['ram-32', 25000]], n);
  for (const n of ['Lenovo ThinkPad T14 Gen 2', 'Lenovo ThinkPad T14 Gen 3', 'Lenovo ThinkPad X13 Gen 5', 'Lenovo IdeaPad Gaming 3']) assert.deepEqual(ram(n), [], n);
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
test('512 GB is $125, 1 TB is $250 from either size, and nothing else is offered', () => {
  const ssd = (now) => upgradesFor(fake('Dell Latitude 5420', ['16 GB RAM', now])).ssd.map((u) => [u.size, u.price]);
  assert.deepEqual(ssd('256 GB SSD'), [[512, 12500], [1024, 25000]]);
  assert.deepEqual(ssd('512 GB SSD'), [[1024, 25000]]);
  assert.deepEqual(ssd('1 TB SSD'), []);
});
test('memory and storage prices add up; two drives cannot be picked; one computer can have its own price', () => {
  const p = fake('Dell Latitude 5420', ['16 GB RAM', '256 GB SSD']);
  assert.deepEqual([pickUpgrades(p, ['ram-32', 'ssd-1024']).price, pickUpgrades(p, ['ram-32']).price, pickUpgrades(p, []).price], [40000, 15000, 0]);
  assert.equal(pickUpgrades(p, ['ssd-512', 'ssd-1024']).missing, true);
  PRICES['T-1'] = { ssd: { 1024: 100 } }; // test-only number
  try { assert.equal(pickUpgrades(p, ['ssd-1024']).price, 100); } finally { delete PRICES['T-1']; }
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
  assert.equal(u.price, 25000);
  assert.equal(upgradeLineName(p, u.list[0]), 'Upgrade: 1 TB SSD instead of 512 GB, fitted in Lenovo ThinkPad X1 Yoga Gen 6 (TG-028)');
});
