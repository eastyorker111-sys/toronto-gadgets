// Runs before every build, after build-merchant-feed. Writes the two Chinese product lists for Google
// (google-shopping-feed-zh-hans.xml and -zh-hant.xml) and the /zh lines in the sitemap.
import { readFile, writeFile } from "node:fs/promises";
import { chineseFeed, feedFile, SCRIPTS, sitemapWithChinese } from "../shop/chinese.mjs";

const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const english = await readFile("public/google-shopping-feed.xml", "utf8");
for (const script of SCRIPTS) {
  const xml = chineseFeed(english, items, script);
  await writeFile(`public/${feedFile(script)}`, xml);
  console.log(`chinese-feeds: ${(xml.match(/<item>/g) || []).length} laptops in ${feedFile(script)}`);
}
await writeFile("public/sitemap.xml", sitemapWithChinese(await readFile("public/sitemap.xml", "utf8"), items, new Date().toISOString().slice(0, 10)));
