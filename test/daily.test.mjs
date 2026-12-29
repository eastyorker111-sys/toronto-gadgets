import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { addDays, canFeature, caption, extendPlan, feedLines, pickFor, story, torontoDay, withDaily } from '../shop/daily.mjs';
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const { items } = read('app/data/shop.json'), { days, start } = read('app/data/daily.json'), media = read('app/data/laptop-media.json');
const stock = items.filter(canFeature);

test('the day changes at midnight in Toronto, winter and summer', () => {
  assert.equal(torontoDay(new Date('2027-01-01T04:59:00Z')), '2026-12-31');
  assert.equal(torontoDay(new Date('2027-01-01T05:00:00Z')), '2027-01-01');
  assert.equal(torontoDay(new Date('2027-07-01T04:00:00Z')), '2027-07-01');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
});
test('every planned day has a laptop in stock, and no laptop comes back within a week', () => {
  const list = Object.keys(days);
  assert.ok(list.length >= 28);
  for (const d of list) for (let n = 1; n < 7; n++) if (days[addDays(d, n)]) assert.notEqual(days[d], days[addDays(d, n)], d);
});
test('when the planned laptop sells, the day gets another one in stock', () => {
  const day = Object.keys(days)[3];
  const sold = items.map((i) => (i.sku === days[day] ? { ...i, stock: 0 } : i));
  const p = pickFor(day, days, sold);
  assert.ok(p.stock > 0 && p.sku !== days[day]);
  assert.equal(pickFor('2031-01-01', days, items).stock > 0, true);
  assert.equal(pickFor(day, days, []), null);
});
test('extending keeps the days that are still good and replaces sold ones', () => {
  const [a, b] = Object.keys(days);
  const next = extendPlan(days, items.map((i) => (i.sku === days[b] ? { ...i, stock: 0 } : i)), start, 60);
  assert.equal(next[a], days[a]);
  assert.notEqual(next[b], days[b]);
  assert.ok(Object.keys(next).length >= 60);
});
test('the words are true to the listing and keep to our rules', () => {
  for (const i of stock) for (const c of ['social', 'pin', 'google', 'youtube']) {
    const text = caption(i, c);
    assert.ok(text.includes(story(i).price), i.sku);
    assert.match(text, /15-day warranty/);
    assert.doesNotMatch(text, /refurbished|renewed|pre-owned|like new|tech xperts|gerrard|90-day|undefined|null|NaN/i, i.sku);
    if (c === 'google') assert.ok(text.length <= 1500);
    if (c === 'pin') assert.ok(text.length <= 800, `${i.sku} ${text.length}`);
  }
});
test('every laptop in stock has its picture and video, and every product its share picture', () => {
  for (const i of stock) for (const k of ['share', 'card', 'video', 'thumb']) assert.ok(media[i.sku]?.[k] && existsSync(`public${media[i.sku][k]}`), `${i.sku} ${k}`);
});
test('the feed gets one line a day, starting on the first day, above the older posts', () => {
  const third = addDays(start, 2);
  const lines = feedLines(third, days, items, media, start);
  assert.equal(lines.length, 3);
  assert.match(lines[0], new RegExp(`laptop-of-the-day-${third}`));
  assert.equal(feedLines(addDays(start, -1), days, items, media, start).length, 0);
  const out = withDaily('<channel>\n  <item>old</item>\n</channel>', lines);
  assert.ok(out.indexOf(third) < out.indexOf('old') && out.match(/<item>/g).length === 4);
});
