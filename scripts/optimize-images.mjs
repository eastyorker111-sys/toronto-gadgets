// Builds the resized WebP files that image-loader.js points to.
// Covers every width Next.js can request (default deviceSizes + imageSizes).
import sharp from "sharp";
import { mkdir, readdir, stat } from "node:fs/promises";
import { join, dirname } from "node:path";

const widths = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const dirs = ["brand", "categories", "shop-img", "tg-photos"];
const root = "public";
const out = join(root, "_img");
let count = 0;
for (const dir of dirs) {
  for (const file of await readdir(join(root, dir))) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue;
    const input = join(root, dir, file);
    const { width: original } = await sharp(input).metadata();
    for (const w of widths) {
      const target = join(out, dir, `${file.replace(/\.[a-z]+$/i, "")}-${w}.webp`);
      try { if ((await stat(target)).mtimeMs >= (await stat(input)).mtimeMs) continue; } catch {}
      await mkdir(dirname(target), { recursive: true });
      await sharp(input).resize({ width: Math.min(w, original), withoutEnlargement: true }).webp({ quality: 75 }).toFile(target);
      count++;
    }
  }
}
console.log(`optimize-images: ${count} files written`);
