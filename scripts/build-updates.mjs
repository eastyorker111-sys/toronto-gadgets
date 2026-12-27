// Runs before every build. One post in app/data/updates.json (plus its picture in public/updates/)
// becomes a page, structured data, a sitemap line, a feed entry and an llms.txt line. The IndexNow
// workflow then tells search engines, because it reads the sitemap. A bad post stops the build.
import { existsSync, statSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { checkUpdates, feedXml, sitemapWithUpdates } from "../app/updates/updates.mjs";

const list = JSON.parse(await readFile("app/data/updates.json", "utf8"));
const bad = checkUpdates(list, (p) => existsSync(`public${p}`));
if (bad.length) throw new Error(`updates.json:\n${bad.join("\n")}`);
await writeFile("public/updates.xml", feedXml(list, Object.fromEntries(list.map((u) => [u.image, statSync(`public${u.image}`).size]))));
await writeFile("public/sitemap.xml", sitemapWithUpdates(await readFile("public/sitemap.xml", "utf8"), list));
console.log(`updates: ${list.length} posts in the feed and sitemap`);
