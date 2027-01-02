// Runs before every build, after build-merchant-feed. Writes the French product list for Google
// (https://torontogadgets.com/google-shopping-feed-fr.xml) and the /fr lines in the sitemap.
import { readFile, writeFile } from "node:fs/promises";
import { frenchFeed, sitemapWithFrench } from "../shop/french.mjs";

const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const xml = frenchFeed(await readFile("public/google-shopping-feed.xml", "utf8"), items);
await writeFile("public/google-shopping-feed-fr.xml", xml);
await writeFile("public/sitemap.xml", sitemapWithFrench(await readFile("public/sitemap.xml", "utf8"), items, new Date().toISOString().slice(0, 10)));
console.log(`french-feed: ${(xml.match(/<item>/g) || []).length} laptops in the French Google feed`);
