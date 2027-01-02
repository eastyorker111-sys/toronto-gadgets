import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chineseFeed, chineseItems, SCRIPTS, sitemapWithChinese, zhDescription, zhHighlights, zhSpec, zhTitle } from '../shop/chinese.mjs';
import { merchantFeed } from '../shop/google.mjs';
const { items } = JSON.parse(readFileSync('app/data/shop.json', 'utf8'));
const list = chineseItems(items);
// Common characters that exist in only one of the two scripts, so a mixed-up pair is caught.
const SIMPLIFIED_ONLY = /[这为们键盘测试电脑笔记内显块发货传单级购还问请个状况体检价钱养维换优码订详门号无标题触机么装与经独销没关联邮踪处储亿间顿]/;
const TRADITIONAL_ONLY = /[這為們鍵盤測試電腦筆記內顯塊發貨傳單級購還問請個狀況體檢價錢養維換優碼訂詳門號無標題觸機麼裝與經獨銷沒關聯郵蹤處儲億間頓]/;
test('specs read in Chinese, and unknown English ones are left out', () => {
  assert.equal(zhSpec('32 GB RAM', 'hans'), '32 GB 内存');
  assert.equal(zhSpec('32 GB RAM', 'hant'), '32 GB 記憶體');
  assert.equal(zhSpec('1 TB SSD', 'hans'), '1 TB 固态硬盘');
  assert.equal(zhSpec('13.3″ touch', 'hant'), '13.3″ 觸控螢幕');
  assert.equal(zhSpec('Core i7 (11th gen)', 'hans'), 'Core i7（第 11 代）');
  assert.equal(zhSpec('Core i7 10th gen', 'hant'), 'Core i7 第 10 代');
  assert.equal(zhSpec('battery included', 'hans'), '');
});
test('no English sentences, and the two scripts never mix, in any title or description', () => {
  assert.ok(list.length > 20);
  for (const s of SCRIPTS) for (const i of list) {
    const text = `${zhTitle(i, s)} ${zhDescription(i, s)} ${zhHighlights(i, s)}`;
    assert.doesNotMatch(text, /\b(with|used|tested|touch|screen|open box|warranty|shipping|free|new|RAM|SSD)\b/i, i.sku);
    if (s === 'hans') assert.doesNotMatch(text, TRADITIONAL_ONLY, i.sku);
    else assert.doesNotMatch(text, SIMPLIFIED_ONLY, i.sku);
  }
});
test('the Chinese feeds keep the price, stock and shipping of the English one', () => {
  const en = merchantFeed(items);
  const rows = (x) => new Map((x.match(/<item>[\s\S]*?<\/item>/g) || []).map((r) => [/<g:id>([^<]*)/.exec(r)[1], r]));
  const pick = (r, t) => (r.match(new RegExp(`<g:${t}>[^<]*`, 'g')) || []).join();
  const a = rows(en);
  for (const s of SCRIPTS) {
    const b = rows(chineseFeed(en, items, s));
    assert.equal(b.size, list.filter((i) => a.has(i.sku || i.id)).length);
    assert.ok(b.size > 20);
    for (const [id, r] of b) {
      for (const t of ['price', 'availability', 'condition', 'postal_code', 'image_link', 'gtin', 'mpn']) assert.equal(pick(r, t), pick(a.get(id), t), `${id} ${t}`);
      assert.ok(r.includes(`<link>https://torontogadgets.com/zh/${s}/laptops/`));
      assert.doesNotMatch(r, /Canada Post|15-day|Tested/);
    }
  }
});
test('Chinese pages join the sitemap once', () => {
  const once = sitemapWithChinese('<urlset>\n</urlset>', items, '2027-01-02');
  assert.equal(sitemapWithChinese(once, items, '2027-01-02'), once);
});
test('every cart line that exists in French also exists in Chinese, in both scripts', () => {
  const keys = (file) => new Set([...readFileSync(file, 'utf8').matchAll(/(?:"((?:[^"\\]|\\.)+)"|\b([A-Za-z]+)): (?="|\[")/g)].map((m) => m[1] || m[2]));
  const fr = keys('app/cart/fr.ts'), zh = keys('app/cart/zh.ts');
  assert.ok(fr.size > 60);
  assert.deepEqual([...fr].filter((k) => !zh.has(k)), []);
});
