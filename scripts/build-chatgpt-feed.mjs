// Runs before every build. Writes the product feed for ChatGPT from the shop snapshot, like the Google one:
// https://torontogadgets.com/chatgpt-feed.jsonl (the address to give OpenAI) and chatgpt-feed.csv (hand upload).
// A product that breaks a rule is left out and named in the build log; it never stops the build.
import { readFile, writeFile } from "node:fs/promises";
import { feedErrors, feedRow, leaveOut, toCsv, toJsonl } from "../shop/chatgpt.mjs";

const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const seen = new Set();
const rows = items.filter((i) => !leaveOut(i)).map(feedRow).filter((r) => {
  const errors = [...feedErrors([r]), ...(seen.has(r.item_id) ? [`${r.item_id}: item_id used twice`] : [])];
  seen.add(r.item_id);
  if (errors.length) console.warn(`chatgpt-feed: left out ${errors.join("; ")}`);
  return !errors.length;
});
await writeFile("public/chatgpt-feed.jsonl", toJsonl(rows));
await writeFile("public/chatgpt-feed.csv", toCsv(rows));
console.log(`chatgpt-feed: ${rows.length} of ${items.length} products (${rows.filter((r) => r.availability === "in_stock").length} in stock)`);
