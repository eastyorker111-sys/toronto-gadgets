import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { checkUpdates, feedXml, newestFirst, sitemapWithUpdates } from '../app/updates/updates.mjs';

const real = JSON.parse(readFileSync('app/data/updates.json', 'utf8'));
const post = (over = {}) => ({ ...real[0], ...over });

test('the posts on the site are valid and their pictures exist', () => {
  assert.deepEqual(checkUpdates(real, (p) => existsSync(`public${p}`)), []);
});
test('bad posts are refused', () => {
  assert.equal(checkUpdates([]).length, 1);
  assert.match(checkUpdates([post(), post()])[0], /used twice/);
  for (const over of [{ slug: 'Bad Slug' }, { date: 'today' }, { updated: '2020-01-01' }, { description: 'short' }, { alt: '' }, { text: [] }, { image: '/x.gif' }, { link: { label: 'x', href: 'https://a.com' } }]) {
    assert.equal(checkUpdates([post(over)]).length, 1, JSON.stringify(over));
  }
  assert.match(checkUpdates([post()], () => false)[0], /picture not found/);
});
test('newest post comes first', () => {
  assert.deepEqual(newestFirst([post({ slug: 'a', date: '2026-01-01' }), post({ slug: 'b', date: '2026-02-01' })]).map((u) => u.slug), ['b', 'a']);
});
test('the feed escapes text', () => {
  const xml = feedXml([post({ title: 'A & B <c>' })]);
  assert.match(xml, /A &amp; B &lt;c&gt;/);
});
test('the sitemap gets each post once, however often it runs', () => {
  const map = '<urlset>\n  <url><loc>https://torontogadgets.com/</loc></url>\n</urlset>';
  const once = sitemapWithUpdates(map, [post()]);
  assert.equal(sitemapWithUpdates(once, [post()]), once);
  assert.equal(once.split('<loc>').length - 1, 3);
});
