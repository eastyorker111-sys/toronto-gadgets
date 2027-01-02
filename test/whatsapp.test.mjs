import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canFeature, story } from '../shop/daily.mjs';
import { CHANNEL_ABOUT, channelPost, isChannelLink } from '../shop/whatsapp.mjs';
const { items } = JSON.parse(readFileSync('app/data/shop.json', 'utf8'));

test('every channel post is true to the listing and keeps to our rules', () => {
  const stock = items.filter(canFeature);
  assert.ok(stock.length > 0);
  for (const i of stock) {
    const text = channelPost(i);
    for (const part of [i.name, story(i).price, `/shop/${i.slug}`, '15-day warranty']) assert.ok(text.includes(part), `${i.sku} ${part}`);
    assert.equal(text.includes('similar one'), !!i.photoNote, i.sku);
    assert.doesNotMatch(text, /refurbished|renewed|pre-owned|like new|tech xperts|gerrard|undefined|null|NaN/i, i.sku);
    assert.ok(text.length <= 1000, i.sku);
  }
  assert.ok(CHANNEL_ABOUT.length <= 500);
});
test('only a real channel address counts, and the saved one is real or empty', () => {
  assert.ok(isChannelLink('https://whatsapp.com/channel/0029Va4K0PZ5a245NkngBA2M'));
  for (const bad of ['', undefined, 'https://wa.me/14372376895', 'https://whatsapp.com/channel/', 'http://whatsapp.com/channel/0029Va4K0PZ5a245NkngBA2M']) assert.equal(isChannelLink(bad), false);
  const saved = readFileSync('app/data/contact.ts', 'utf8').match(/whatsAppChannel: "([^"]*)"/)[1];
  assert.ok(saved === '' || isChannelLink(saved));
});
