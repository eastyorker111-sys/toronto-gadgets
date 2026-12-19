// Used by .github/workflows/refresh-shop.yml. Reads the live shop catalog (the same list the shop
// shows, built from Square) and updates app/data/shop.json when products, prices or stock changed,
// so new Square items get their own indexable page, sitemap entry and Google feed entry.
import { readFile, writeFile } from "node:fs/promises";

const file = "app/data/shop.json";
const r = await fetch("https://torontogadgets.com/api/shop/catalog", { signal: AbortSignal.timeout(30000) });
if (!r.ok) throw new Error(`catalog ${r.status}`);
const live = await r.json();
if (!Array.isArray(live.items) || live.items.length < 10) throw new Error("Catalog looks empty, not updating.");
const old = JSON.parse(await readFile(file, "utf8"));
const strip = (items) => JSON.stringify(items.map(({ localImage, ...rest }) => rest));
if (strip(old.items) === strip(live.items)) {
  console.log(`refresh-shop: no change (${live.items.length} products)`);
} else {
  await writeFile(file, JSON.stringify({ updatedAt: live.updatedAt, items: live.items }, null, 1) + "\n");
  console.log(`refresh-shop: updated, ${old.items.length} -> ${live.items.length} products`);
}
