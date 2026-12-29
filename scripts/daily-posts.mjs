// Writes the posts for the planned days (picture, video and words for each channel) as one page to work from.
//   node scripts/daily-posts.mjs <out-dir> [days]
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { addDays, caption, pickFor, torontoDay, videoTitle } from "../shop/daily.mjs";
const [out, days = "28"] = process.argv.slice(2);
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const { items } = read("app/data/shop.json"), plan = read("app/data/daily.json"), media = read("app/data/laptop-media.json");
mkdirSync(out, { recursive: true });
const today = torontoDay(), first = today > plan.start ? today : plan.start;
const posts = Array.from({ length: Number(days) }, (_, n) => addDays(first, n)).map((day) => {
  const i = pickFor(day, plan.days, items), m = media[i.sku];
  copyFileSync(`public${m.card}`, `${out}/${day}-${i.sku}.jpg`);
  copyFileSync(`public${m.video}`, `${out}/${day}-${i.sku}.mp4`);
  return { day, sku: i.sku, name: i.name, card: m.card, video: m.video, title: videoTitle(i), social: caption(i, "social"), google: caption(i, "google"), youtube: caption(i, "youtube") };
});
writeFileSync(`${out}/posts.json`, `${JSON.stringify(posts, null, 1)}\n`);
writeFileSync(`${out}/POSTS.md`, `# Laptop of the day: ${posts.length} days of posts\n\n${posts.map((p) => `## ${p.day}: ${p.name} (${p.sku})\n\n**Facebook and Instagram**\n\n${p.social}\n\n**YouTube title**\n\n${p.title}\n`).join("\n")}`);
console.log(`daily-posts: ${posts.length} days in ${out}`);
