// Runs before every build. Writes the Microsoft Merchant Center product feed
// (https://torontogadgets.com/bing-shopping-feed.xml) and its photos (public/bing-img).
// Microsoft's Product Ads policy is stricter than Google's, so this feed keeps only items that are
// in stock, have one exact model, and have a photo of that model. Its photos show just the product on
// white, because Microsoft allows no text on a photo and little empty space around the product.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { SITE, imageUrl, merchantFeed } from "../shop/google.mjs";

const LABELS = { "Business laptops": "Laptops", Workstations: "Mobile workstations", Audio: "Headphones & earbuds" };
const VAGUE = /\b(vary|varies|several models|we confirm (the |your )?(phone )?(model|type))/i;
const SIZE = 1000, INNER = 920;
const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));

// TG-118: its photo is mostly empty background. Remove from the list once it has a closer photo.
const SKIP = ["TG-118"];
const exact = (i) =>
  !SKIP.includes(i.sku) &&
  i.stock > 0 && !i.photoNote && !i.specs.some((s) => VAGUE.test(s)) &&
  i.condition !== "Open box"; // Microsoft only knows new, used and refurbished

await rm("public/bing-img", { recursive: true, force: true });
await mkdir("public/bing-img", { recursive: true });
// Computers, and "cover" photos (cards with our label on them), use the cut-out. Accessories keep
// their plain photo, because a cut-out can lose thin parts like router antennas.
const COMPUTERS = ["Business laptops", "Workstations", "2-in-1 & tablets"];
async function photoOf(i) {
  if (i.cover || (i.float && COMPUTERS.includes(i.category))) return readFile(`public${i.float || "/none"}`).catch(() => null);
  const url = imageUrl(i);
  if (!url) return null; // no photo yet: leave it out of the feed
  if (url.startsWith(SITE)) return readFile(`public${url.slice(SITE.length)}`);
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
  return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
}
const photos = new Map();
await Promise.all(items.filter(exact).map(async (i) => {
  const photo = await photoOf(i);
  if (!photo) return;
  const product = await sharp(photo).trim().resize(INNER, INNER, { fit: "inside" }).png({ compressionLevel: 1 }).toBuffer();
  await sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: "#ffffff" } })
    .composite([{ input: product }]).jpeg({ quality: 88 }).toFile(`public/bing-img/${i.sku}.jpg`);
  photos.set(i.id, `${SITE}/bing-img/${i.sku}.jpg`);
}));
const feed = merchantFeed(items.filter((i) => photos.has(i.id)), (c) => LABELS[c] || c, {
  image: (i) => photos.get(i.id),
  details: false,
  noCode: (i) => i.condition !== "New", // new products do have a barcode number, we just don't have it on file
});
// Microsoft refused titles like "Surface Laptop 4, 13.5″" for "Disallowed Special Characters",
// so this feed writes screen sizes in words: "13.5-inch".
const xml = feed.replace(/(\d)\s*(?:[″”“]|&quot;)/g, "$1-inch");
await writeFile("public/bing-shopping-feed.xml", xml);
console.log(`bing-feed: ${photos.size} of ${items.length} products in the Microsoft feed`);
