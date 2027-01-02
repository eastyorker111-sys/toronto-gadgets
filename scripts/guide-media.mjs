// Makes the pictures and the short video for a guide from its entry in app/data/guides.json:
//   node scripts/guide-media.mjs [slug ...]     (no slug = every guide with a "video")
//   node scripts/guide-media.mjs --card public/updates/x.jpg phone "Line 1" "Line 2" "Step 1" "Step 2" ...
//   repair-<language> makes the same from app/data/language-guides.json (needs the Noto fonts for that script)
// public/guides/<slug>.jpg   square card for the share picture, Pinterest, Facebook, Instagram, Google
// public/videos/<slug>.mp4   vertical video for the website, Reels, Shorts and TikTok (no sound, big captions)
// public/videos/<slug>.jpg   its thumbnail
// Run it by hand and commit the files. Needs Google Chrome and ffmpeg, no packages.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const root = resolve(".");
const secondsFile = "app/data/video-seconds.json";
const tmp = mkdtempSync(join(tmpdir(), "guide-media-"));
const font = (f) => `url(file://${root}/app/fonts/${f})`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const css = `
@font-face{font-family:F;src:${font("fraunces-latin-600-normal.woff2")}}
@font-face{font-family:F;font-style:italic;src:${font("fraunces-latin-600-italic.woff2")}}
@font-face{font-family:P;font-weight:100 700;src:${font("IBMPlexSans-latin.woff2")}}
*{box-sizing:border-box;margin:0}body{background:#ecd8a8;color:#293b3b;font-family:P;width:1080px;overflow:hidden;position:relative}
.brand{font:600 42px F}h1{font:600 104px/1.02 F;letter-spacing:-.025em}h1 i{display:block}
.art{display:block;object-fit:contain;filter:drop-shadow(0 26px 22px rgba(41,59,59,.32))}
.step{display:flex;gap:28px;align-items:center;background:#f3e6c4;border-radius:28px;font-weight:600}
.step b{flex:none;display:grid;place-items:center;border-radius:50%;background:#293b3b;color:#ecd8a8;font-weight:700}
.on{background:#293b3b;color:#f3e6c4}.on b{background:#ecd8a8;color:#293b3b}
.foot{position:absolute;left:0;right:0;bottom:0;background:#1c2929;color:#ecd8a8;display:flex;justify-content:space-between;align-items:center;padding:0 60px}`;
// Other scripts: headings in a Noto serif, no fake italics, more room between lines, right-to-left where needed.
const NOTO = { "zh-Hans": ["Noto Serif CJK SC", "Noto Sans CJK SC"], "zh-Hant": ["Noto Serif CJK TC", "Noto Sans CJK TC"], ta: ["Noto Serif Tamil", "Noto Sans Tamil"], fa: ["Noto Naskh Arabic", "Noto Naskh Arabic"], ar: ["Noto Naskh Arabic", "Noto Naskh Arabic"], ur: ["Noto Nastaliq Urdu", "Noto Nastaliq Urdu"], ru: ["Noto Serif", "Noto Sans"], ko: ["Noto Serif CJK KR", "Noto Sans CJK KR"], bn: ["Noto Serif Bengali", "Noto Sans Bengali"], gu: ["Noto Serif Gujarati", "Noto Sans Gujarati"], hi: ["Noto Serif Devanagari", "Noto Sans Devanagari"], pa: ["Noto Serif Gurmukhi", "Noto Sans Gurmukhi"], vi: ["Noto Serif", "Noto Sans"] };
let lang = null; // { code, dir } while a language video is being made
const langCss = () => {
  if (!lang || !NOTO[lang.code]) return "";
  const [serif, sans] = NOTO[lang.code];
  // The site fonts have no Vietnamese accents, so whole words use Noto there instead of a mix.
  const own = (f) => (lang.code === "vi" ? "" : `${f},`);
  return `body{font-family:${own("P")}"${sans}";word-break:keep-all}h1{font-family:${own("F")}"${serif}";line-height:${lang.code === "ur" ? 1.75 : 1.25};letter-spacing:0}h1 i{font-style:normal}.step b{font-family:P;line-height:1}.foot span{line-height:${lang.code === "ur" ? 1.8 : 1.45}!important}.step{line-height:${lang.code === "ur" ? 1.9 : 1.35}!important}`;
};
const page = (h, body) => `<!doctype html><html lang="${lang?.code ?? "en"}" dir="${lang?.dir ?? "ltr"}"><meta charset="utf-8"><style>${css}body{height:${h}px}${langCss()}</style>${body}`;
function shot(name, h, body) {
  const html = join(tmp, `${name}.html`), png = join(tmp, `${name}.png`);
  writeFileSync(html, page(h, body));
  execFileSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", `--window-size=1080,${h}`, "--virtual-time-budget=1500", `--screenshot=${png}`, `file://${html}`], { stdio: "ignore" });
  return png;
}
const jpg = (png, out) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-q:v", "3", out]);
const steps = (list, now, size, pad) => list.map((s, i) => `<div class="step${i === now ? " on" : ""}" style="font-size:${size}px;padding:${pad}px 32px;line-height:1.2"><b style="width:${size * 1.45}px;height:${size * 1.45}px">${i + 1}</b><span>${esc(s)}</span></div>`).join("");
const art = (cut) => `file://${root}/public/tg-cut/${cut}.webp`;

function card(v, cut, out, topic = "") {
  jpg(shot("card", 1080, `<div style="padding:56px 60px"><div class="brand" style="display:flex;justify-content:space-between;align-items:baseline"><span style="white-space:nowrap">TG Toronto Gadgets</span><span style="font:600 ${lang ? 25 : 27}px P;white-space:nowrap">${esc(topic)}</span></div>
    <div style="display:flex;gap:30px;align-items:center;height:290px"><h1 style="font-size:${lang ? 64 : 78}px;flex:1">${esc(v.hook)}<i>${esc(v.hook2)}</i></h1><img class="art" src="${art(cut)}" style="width:300px;height:270px"></div>
    <div style="display:grid;gap:14px">${steps(v.steps, -1, 32, 13)}</div></div>
    <div class="foot" style="height:152px"><span dir="ltr" style="font:600 58px F">(437) 237-6895</span><span style="font-size:29px;font-weight:600;text-align:right;line-height:1.45">torontogadgets.com<br>${lang ? esc(lang.place) : "Toronto, Vaughan &amp; Markham"}</span></div>`), out);
}

function video(g) {
  const v = g.video, H = 1920;
  const head = `<div class="brand" style="padding:150px 70px 0">TG Toronto Gadgets${g.topic ? `<div style="font:600 40px P;margin-top:14px">${esc(g.topic)}</div>` : ""}</div>`;
  const scenes = [
    [2.6, `${head}<h1 style="padding:60px 70px 0;font-size:${lang ? 104 : 124}px">${esc(v.hook)}<i>${esc(v.hook2)}</i></h1><img class="art" src="${art(g.cut)}" style="width:820px;height:760px;margin:70px auto 0">`],
    ...v.steps.map((_, i) => [2.7, `${head}<div style="display:flex;align-items:center;gap:20px;padding:30px 70px 0;height:330px"><h1 style="font-size:80px;flex:1">${esc(v.hook)}<i>${esc(v.hook2)}</i></h1><img class="art" src="${art(g.cut)}" style="width:280px;height:280px"></div>
      <div style="display:grid;gap:26px;padding:40px 70px 0">${steps(v.steps.slice(0, i + 1), i, 52, 28)}</div>`]),
    [3.6, `${head}<h1 style="padding:120px 70px 0;font-size:${lang ? 104 : 124}px">${lang ? `${esc(lang.end[0])}<i>${esc(lang.end[1])}</i>` : "Need a hand?<i>We're here to help.</i>"}</h1><p style="padding:60px 70px 0;font-size:54px;line-height:1.6">${lang ? esc(lang.endline) : "You get a price before any work starts."}</p>
      <p style="padding:70px 70px 0;font:600 96px F"><bdi dir="ltr">(437) 237-6895</bdi></p><p style="padding:24px 70px 0;font-size:54px;font-weight:600">torontogadgets.com</p><p style="padding:24px 70px 0;font-size:42px">${lang ? esc(lang.place) : "Toronto, Vaughan &amp; Markham"}</p>`],
  ];
  if (g.shop) scenes.at(-1)[1] = scenes.at(-1)[1].replace("You get a price before any work starts.", "Tested laptops, graded honestly, with a 15-day warranty.").replace("Toronto, Vaughan &amp; Markham", "Free pickup in Toronto, or shipped across Canada");
  const pngs = scenes.map(([, b], i) => shot(`s${i}`, H, b));
  jpg(pngs[0], `public/videos/${g.slug}.jpg`);
  const F = 0.35;
  let at = 0, last = "0:v", chain = "";
  for (let i = 1; i < scenes.length; i++) {
    at += scenes[i - 1][0] - F;
    chain += `[${last}][${i}:v]xfade=transition=${i === 1 || i === scenes.length - 1 ? "slideleft" : "fade"}:duration=${F}:offset=${at.toFixed(2)}[x${i}];`;
    last = `x${i}`;
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...scenes.flatMap(([d], i) => ["-loop", "1", "-framerate", "30", "-t", String(d), "-i", pngs[i]]),
    "-filter_complex", `${chain}[${last}]format=yuv420p[v]`, "-map", "[v]", "-c:v", "libx264", "-crf", "23", "-preset", "medium", "-metadata", `title=${v.title}`, "-metadata", "artist=Toronto Gadgets", "-metadata", `comment=${[g.topic, ...v.steps].filter(Boolean).join(". ")}. torontogadgets.com`, "-metadata", `keywords=${(g.keywords || []).join(", ")}`, "-movflags", "+faststart", `public/videos/${g.slug}.mp4`]);
  return Math.round(at + scenes.at(-1)[0]);
}

const want = process.argv.slice(2);
// One card for an Updates post: --card <out.jpg> <cut> <line 1> <line 2> <step> ...
if (want[0] === "--card") { const [, out, cut, hook, hook2, ...list] = want; card({ hook, hook2, steps: list }, cut, out); process.exit(0); }
const guides = JSON.parse(readFileSync("app/data/guides.json", "utf8")).filter((g) => g.video && (!want.length || want.includes(g.slug)));
for (const d of ["public/guides", "public/videos"]) mkdirSync(d, { recursive: true });
const seconds = existsSync(secondsFile) ? JSON.parse(readFileSync(secondsFile, "utf8")) : {};
for (const g of guides) {
  card(g.video, g.cut, `public/guides/${g.slug}.jpg`, g.topic);
  seconds[g.slug] = video(g);
  console.log(g.slug, `${seconds[g.slug]} s`);
}
const langInfo = readFileSync("app/data/languages.ts", "utf8");
for (const l of JSON.parse(readFileSync("app/data/language-guides.json", "utf8"))) {
  const slug = `repair-${l.slug}`;
  if (want.length && !want.includes(slug)) continue;
  const [, code, dir] = langInfo.match(new RegExp(`slug: "${l.slug}", code: "([^"]+)".*?dir: "([^"]+)"`)) || [];
  if (!code) throw new Error(`${l.slug} is not in app/data/languages.ts`);
  lang = { code, dir, end: l.end, endline: l.endline, place: l.place };
  card(l.video, "phone", `public/guides/${slug}.jpg`, l.video.topic);
  seconds[slug] = video({ slug, cut: "phone", topic: l.video.topic, keywords: l.repair.keywords, video: l.video });
  console.log(slug, `${seconds[slug]} s`);
}
writeFileSync(secondsFile, `${JSON.stringify(seconds, null, 2)}\n`);
