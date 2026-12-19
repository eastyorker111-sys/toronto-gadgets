// Runs before every build, after sync-square. Writes the Google Merchant Center product feed
// (https://torontogadgets.com/google-shopping-feed.xml) from the shop snapshot.
import { readFile, writeFile } from "node:fs/promises";
import { merchantFeed } from "../shop/google.mjs";

// Same labels as CATEGORY_LABELS in app/lib/shop.ts.
const LABELS = { "Business laptops": "Laptops", Workstations: "Mobile workstations", Audio: "Headphones & earbuds" };
const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const xml = merchantFeed(items, (c) => LABELS[c] || c);
await writeFile("public/google-shopping-feed.xml", xml);
console.log(`merchant-feed: ${(xml.match(/<item>/g) || []).length} of ${items.length} products in the Google feed`);
