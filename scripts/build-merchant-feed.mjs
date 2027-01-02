// Runs before every build, after sync-square. Writes the Google Merchant Center product feed
// (https://torontogadgets.com/google-shopping-feed.xml) from the shop snapshot.
import { readFile, writeFile } from "node:fs/promises";
import { merchantFeed } from "../shop/google.mjs";
import { addAnswersToFeed } from "../shop/laptop-answers.mjs";
import { loadModelGuides } from "./load-model-guides.mjs";

// Same labels as CATEGORY_LABELS in app/lib/shop.ts.
const LABELS = { "Business laptops": "Laptops", Workstations: "Mobile workstations", Audio: "Headphones & earbuds" };
const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
// Shopping ads need one exact product per listing. Items whose brand, model or
// design is picked at sale time ("Brand and model vary", "Several models in
// store") break that rule (Microsoft Merchant Center suspended the store for it),
// so they stay on the website but are left out of the shopping feed.
const VAGUE = /\b(vary|varies|several models|we confirm (the )?(model|type))/i;
const exact = items.filter((i) => !(i.specs || []).some((s) => VAGUE.test(s)));
const xml = merchantFeed(exact, (c) => LABELS[c] || c);
// Questions and answers for Google's AI (g:question_and_answer), the same ones the product page shows.
await writeFile("public/google-shopping-feed.xml", addAnswersToFeed(xml, exact, await loadModelGuides()));
console.log(`merchant-feed: ${(xml.match(/<item>/g) || []).length} of ${items.length} products in the Google feed`);
