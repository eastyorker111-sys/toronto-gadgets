// Runs before every build, after sync-square. Writes the offer tag file for Google Merchant Center
// (https://torontogadgets.com/google-promotions.xml) from shop/gift.mjs. No file while the offer is off.
import { readFile, writeFile, rm } from "node:fs/promises";
import { promotionsFeed } from "../shop/gift.mjs";

const FILE = "public/google-promotions.xml";
const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
// Only name products that are in our Google product feed (written just before this).
const feed = await readFile("public/google-shopping-feed.xml", "utf8");
const inFeed = new Set([...feed.matchAll(/<g:id>([^<]+)<\/g:id>/g)].map((m) => m[1]));
const xml = promotionsFeed(items.filter((i) => inFeed.has(i.sku || i.id)), items);
if (xml) await writeFile(FILE, xml);
else await rm(FILE, { force: true });
console.log(xml ? `offer tags: ${(xml.match(/<g:item_id>/g) || []).length} products carry the offer` : "offer tags: switched off, no file");
