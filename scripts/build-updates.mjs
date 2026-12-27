// Runs before every build. One post in app/data/updates.json (plus its picture in public/updates/)
// becomes a page, structured data, a sitemap line, a feed entry and an llms.txt line. The IndexNow
// workflow then tells search engines, because it reads the sitemap. A bad post stops the build.
import { existsSync, statSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { checkGuides, checkUpdates, feedXml, guideFeedItems, sitemapWithGuides, sitemapWithUpdates } from "../app/updates/updates.mjs";

const list = JSON.parse(await readFile("app/data/updates.json", "utf8"));
const guides = JSON.parse(await readFile("app/data/guides.json", "utf8"));
const hasFile = (p) => existsSync(`public${p}`);
const bad = [...checkUpdates(list, hasFile), ...checkGuides(guides, hasFile)];
if (bad.length) throw new Error(`updates.json or guides.json:\n${bad.join("\n")}`);
const feed = [...list, ...guideFeedItems(guides)];
await writeFile("public/updates.xml", feedXml(feed, Object.fromEntries(feed.map((u) => [u.image, statSync(`public${u.image}`).size]))));
await writeFile("public/sitemap.xml", sitemapWithGuides(sitemapWithUpdates(await readFile("public/sitemap.xml", "utf8"), list), guides));
console.log(`updates: ${list.length} posts and ${guides.length} guides in the feed and sitemap`);
