// Runs before every build, before the product feed. Makes the product photos Google sees
// (public/google-img): just the product on plain white, filling about 90% of a square, at its real
// size (never blown up). Google refuses product photos with words or labels on them, so the site's
// photo cards ("Toronto Gadgets · Tested") must not go in the feed.
import { mkdir, readFile, readdir, rm } from "node:fs/promises";
import sharp from "sharp";
import { needsPlainPhoto } from "../shop/google.mjs";

const OUT = "public/google-img", FILL = 0.9, MIN = 500;
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

async function onWhite(input, name) {
  const product = await sharp(input).trim({ threshold: 1 }).png({ compressionLevel: 1 }).toBuffer({ resolveWithObject: true });
  const size = Math.max(MIN, Math.ceil(Math.max(product.info.width, product.info.height) / FILL));
  await sharp({ create: { width: size, height: size, channels: 3, background: "#ffffff" } })
    .composite([{ input: product.data }]).jpeg({ quality: 88 }).toFile(`${OUT}/${name}.jpg`);
}

const { items } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const jobs = [
  ...(await readdir("public/tg-gallery")).filter((f) => f.endsWith(".webp")).map((f) => [`public/tg-gallery/${f}`, f.slice(0, -5)]),
  ...items.filter(needsPlainPhoto).map((i) => [`public${i.float}`, i.sku]),
];
for (let n = 0; n < jobs.length; n += 8) await Promise.all(jobs.slice(n, n + 8).map((j) => onWhite(...j)));
console.log(`google-images: ${jobs.length} photos on white`);
