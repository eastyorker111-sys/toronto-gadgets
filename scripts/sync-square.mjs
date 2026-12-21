// Runs before every build. Refreshes app/data/shop.json from Square (when SQUARE_ACCESS_TOKEN is
// set as a build secret) and downloads product photos into public/shop-img/ so they are resized
// with the rest of the site's images. Without a token it keeps the committed snapshot.
import { FAMILIES } from "../shop/families.mjs";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { normalizeCatalog, SHOP_LOCATION_ID } from "../shop/normalize.mjs";
import { SKU_FLOATS } from "../shop/sku-floats.mjs";

const dataFile = "app/data/shop.json";
const token = process.env.SQUARE_ACCESS_TOKEN;
const API = "https://connect.squareup.com/v2";
const headers = { Authorization: `Bearer ${token}`, "Square-Version": "2025-10-16", "Content-Type": "application/json" };

async function square(path, body) {
  const r = await fetch(API + path, { method: "POST", headers, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`Square ${path} ${r.status}: ${await r.text()}`);
  return r.json();
}

let snapshot = JSON.parse(await readFile(dataFile, "utf8"));
if (token) {
  try {
    const objects = [], related = [];
    let cursor;
    do {
      const page = await square("/catalog/search", { object_types: ["ITEM"], include_related_objects: true, limit: 100, cursor });
      objects.push(...(page.objects || []));
      related.push(...(page.related_objects || []));
      cursor = page.cursor;
    } while (cursor);
    const stock = {};
    cursor = undefined;
    do {
      const page = await square("/inventory/counts/batch-retrieve", { location_ids: [SHOP_LOCATION_ID], states: ["IN_STOCK"], limit: 1000, cursor });
      for (const c of page.counts || []) stock[c.catalog_object_id] = Number(c.quantity);
      cursor = page.cursor;
    } while (cursor);
    snapshot = { updatedAt: new Date().toISOString(), items: normalizeCatalog(objects, related, stock) };
    console.log(`sync-square: ${snapshot.items.length} products from Square`);
  } catch (e) {
    console.warn(`sync-square: Square read failed, keeping snapshot (${e.message})`);
  }
} else {
  console.log("sync-square: no SQUARE_ACCESS_TOKEN, using committed snapshot");
}

await mkdir("public/shop-img", { recursive: true });
let downloaded = 0;
for (const item of snapshot.items) {
  // Cut-out photos live in public/tg-float (shop/sku-floats.mjs), also for the committed snapshot.
  item.float = SKU_FLOATS.has(item.sku) ? `/tg-float/${item.sku}.webp` : null;
  item.localImage = null;
  // Photos kept in the site itself (see shop/sku-images.mjs) are already local.
  if (item.image?.startsWith("/")) { item.localImage = item.image; continue; }
  if (!item.image || !item.imageId) continue;
  const ext = /\.png$/i.test(item.image) ? "png" : "jpg";
  const file = `public/shop-img/${item.imageId}.${ext}`;
  try {
    await stat(file);
  } catch {
    try {
      const r = await fetch(item.image);
      if (!r.ok) throw new Error(String(r.status));
      await writeFile(file, Buffer.from(await r.arrayBuffer()));
      downloaded++;
    } catch (e) {
      console.warn(`sync-square: photo for ${item.name} not downloaded (${e.message})`);
      continue;
    }
  }
  item.localImage = `/shop-img/${item.imageId}.${ext}`;
}
await writeFile(dataFile, JSON.stringify(snapshot, null, 1) + "\n");
console.log(`sync-square: ${downloaded} photos downloaded`);

// Keep the shop pages in the sitemap (one line per product).
const day = new Date().toISOString().slice(0, 10);
const sitemapFile = "public/sitemap.xml";
const kept = (await readFile(sitemapFile, "utf8")).split("\n").filter((l) => !l.includes("torontogadgets.com/shop") && !l.includes("torontogadgets.com/used"));
const end = kept.findIndex((l) => l.includes("</urlset>"));
const url = (path, freq, pri) => `  <url><loc>https://torontogadgets.com${path}</loc><lastmod>${day}</lastmod><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`;
kept.splice(end, 0, url("/shop", "daily", "0.9"), ...snapshot.items.map((i) => url(`/shop/${i.slug}`, "daily", "0.6")),
  url("/used", "daily", "0.8"), ...FAMILIES.map((f) => url(`/used/${f.slug}`, "daily", "0.8")));
await writeFile(sitemapFile, kept.join("\n"));
