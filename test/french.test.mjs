import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frDescription, frenchFeed, frenchItems, frSpec, frTitle, sitemapWithFrench } from '../shop/french.mjs';
import { merchantFeed } from '../shop/google.mjs';
const { items } = JSON.parse(readFileSync('app/data/shop.json', 'utf8'));
const list = frenchItems(items);
test('specs read in French, and unknown English ones are left out', () => {
  assert.equal(frSpec('32 GB RAM'), '32 Go de RAM');
  assert.equal(frSpec('1 TB SSD'), 'SSD de 1 To');
  assert.equal(frSpec('13.3″ touch'), '13,3″ tactile');
  assert.equal(frSpec('Core i7 (11th gen)'), 'Core i7 (11e gén.)');
  assert.equal(frSpec('battery included'), '');
});
test('no English words in any French title or description', () => {
  assert.ok(list.length > 20);
  for (const i of list) assert.doesNotMatch(`${frTitle(i)} ${frDescription(i)}`, /\b(with|used|tested|touch|screen|open box|warranty|shipping|free|new|RAM,? GB|\d+ GB)\b/i, i.sku);
});
test('the French feed keeps the price, stock and shipping of the English one', () => {
  const en = merchantFeed(items);
  const fr = frenchFeed(en, items);
  const rows = (x) => new Map((x.match(/<item>[\s\S]*?<\/item>/g) || []).map((r) => [/<g:id>([^<]*)/.exec(r)[1], r]));
  const a = rows(en), b = rows(fr);
  assert.ok(b.size > 20);
  const pick = (r, t) => (r.match(new RegExp(`<g:${t}>[^<]*`, 'g')) || []).join();
  for (const [id, r] of b) {
    for (const t of ['price', 'availability', 'condition', 'postal_code', 'image_link', 'gtin', 'mpn']) assert.equal(pick(r, t), pick(a.get(id), t), `${id} ${t}`);
    assert.match(r, /<link>https:\/\/torontogadgets\.com\/fr\/ordinateurs\//);
    assert.doesNotMatch(r, /Canada Post|15-day|Tested/);
  }
});
test('French pages join the sitemap once', () => {
  const once = sitemapWithFrench('<urlset>\n</urlset>', items, '2027-01-02');
  assert.equal(sitemapWithFrench(once, items, '2027-01-02'), once);
});
