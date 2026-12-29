// Makes the pictures and videos for the shop's laptops from app/data/shop.json:
//   node scripts/laptop-media.mjs [SKU ...]      (no SKU = everything that is new or changed)
// public/share/<SKU>-<code>.jpg   1200x630, shown when someone shares the product link (every product)
// public/daily/<SKU>-<code>.jpg   1080x1080 post, .mp4 1080x1920 video, -v.jpg its first picture (laptops in stock)
// The code changes when the price, specs or grade change, so phones never show an old price.
// app/data/laptop-media.json lists what exists. Needs Google Chrome and ffmpeg, no packages.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { canFeature, dollars, story } from "../shop/daily.mjs";
import { isComputer } from "../shop/specs.mjs";
import { conditionBadge } from "../shop/normalize.mjs";

const DESIGN = "1"; // raise to redraw everything
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const root = resolve("."), listFile = "app/data/laptop-media.json";
const tmp = mkdtempSync(join(tmpdir(), "laptop-media-"));
const { items } = JSON.parse(readFileSync("app/data/shop.json", "utf8"));
const old = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : {};
const want = process.argv.slice(2);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const code = (...x) => createHash("sha1").update(JSON.stringify([DESIGN, ...x])).digest("hex").slice(0, 8);
const font = (f) => `url(file://${root}/app/fonts/${f})`;
const TONE = { A: "#2f6b48", B: "#2f5d86", C: "#8a5a3a" };
const tone = (g) => TONE[/^Grade (\w)/.exec(g)?.[1]] || (g === "Open box" ? "#5d4a86" : "#1c2929");
const css = `
@font-face{font-family:F;font-weight:600;src:${font("fraunces-latin-600-normal.woff2")}}
@font-face{font-family:F;font-weight:600;font-style:italic;src:${font("fraunces-latin-600-italic.woff2")}}
@font-face{font-family:P;font-weight:100 700;src:${font("IBMPlexSans-latin.woff2")}}
*{box-sizing:border-box;margin:0}body{background:radial-gradient(circle at 50% 42%,#fbf1d9 0,#ecd8a8 62%);color:#1c2929;font-family:P;overflow:hidden;position:relative}
h1,h2,.f{font-family:F;font-weight:600;letter-spacing:-.02em;line-height:1.04}h1 i{display:block}
.brand{display:flex;align-items:center;gap:.4em;font:600 1em F;white-space:nowrap}.brand img{height:1.5em}
.art{display:block;object-fit:contain;filter:drop-shadow(0 30px 24px rgba(28,41,41,.34))}.box{border-radius:28px;object-fit:cover;filter:none}
.white{mix-blend-mode:multiply;filter:none}
.chip{display:inline-block;border-radius:99px;color:#fff;font-weight:600;white-space:nowrap}
.facts{display:flex;flex-wrap:wrap}.facts span{background:#293b3b;color:#f3e6c4;border-radius:99px;font-weight:600;white-space:nowrap}
.foot{position:absolute;left:0;right:0;bottom:0;background:#1c2929;color:#ecd8a8;display:flex;justify-content:space-between;align-items:center;font-weight:600}`;
function shot(name, w, h, body) {
  const html = join(tmp, `${name}.html`), png = join(tmp, `${name}.png`);
  writeFileSync(html, `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}body{width:${w}px;height:${h}px}</style>${body}`);
  execFileSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", `--window-size=${w},${h}`, "--virtual-time-budget=1500", `--screenshot=${png}`, `file://${html}`], { stdio: "ignore" });
  return png;
}
const jpg = (png, out) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-q:v", "3", out]);
const picture = async (i) => {
  const p = [i.float, i.image].find((x) => x?.startsWith("/") && existsSync(`public${x}`));
  if (p) return { src: `file://${root}/public${p}`, box: p !== i.float };
  if (!i.image?.startsWith("https://")) return null;
  // The photo is only in Square: fetch it for the drawing.
  const file = join(tmp, `${i.sku}.img`);
  const r = await fetch(i.image, { signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!r?.ok) { console.warn(`${i.sku}: photo not available`); return null; }
  writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  return { src: `file://${file}`, white: true };
};
const art = (pic, style) => `<img class="art${pic.box ? " box" : pic.white ? " white" : ""}" src="${pic.src}" style="${style}">`;
const brandRow = (size) => `<div class="brand" style="font-size:${size}px"><img src="file://${root}/public/brand/tg-symbol.png" style="filter:brightness(.32)">Toronto Gadgets</div>`;
const facts = (list, size) => `<div class="facts" style="gap:${size * 0.45}px">${list.map((f) => `<span style="font-size:${size}px;padding:${size * 0.32}px ${size * 0.75}px">${esc(f)}</span>`).join("")}</div>`;
const chip = (g, size) => `<span class="chip" style="background:${tone(g)};font-size:${size}px;padding:${size * 0.28}px ${size * 0.8}px">${esc(g)}</span>`;

function shareCard(i, pic, out) {
  const g = conditionBadge(i.condition), list = isComputer(i) ? story(i).facts : i.specs;
  const size = i.name.length > 34 ? 50 : i.name.length > 24 ? 58 : 68;
  jpg(shot("share", 1200, 630, `<div style="padding:40px 48px;display:grid;grid-template-columns:600px 1fr;gap:24px;height:548px">
    <div style="display:flex;flex-direction:column;gap:20px">${brandRow(27)}<h1 style="font-size:${size}px;margin-top:6px">${esc(i.name)}</h1>${facts(list.slice(0, 4), 23)}
    <div style="margin-top:auto;display:flex;align-items:center;gap:24px">${i.stock ? `<b class="f" style="font-size:82px">${dollars(i.price)}</b>` : ""}${chip(g, 25)}</div></div>
    <div style="display:grid;place-items:center">${art(pic, "width:500px;height:430px")}</div></div>
    <div class="foot" style="height:82px;padding:0 48px;font-size:26px"><span>We check every device. 15-day warranty.</span><span>torontogadgets.com</span></div>`), out);
}
function postCard(i, pic, t, out) {
  jpg(shot("post", 1080, 1080, `<div style="padding:48px 56px 0"><div style="display:flex;justify-content:space-between;align-items:center">${brandRow(34)}<span style="font-size:28px;font-weight:600">Laptop of the day</span></div>
    <h1 style="font-size:82px;margin-top:34px">${esc(t.hook)}<i>${esc(t.hook2)}</i></h1></div>
    <div style="position:absolute;top:308px;left:0;right:0;height:390px;display:grid;place-items:center">${art(pic, "width:660px;height:380px")}</div>
    <div style="position:absolute;left:56px;right:56px;bottom:122px"><h2 style="font-size:${Math.min(56, Math.floor(1750 / i.name.length))}px;white-space:nowrap">${esc(i.name)}</h2>
    <div style="display:flex;justify-content:space-between;align-items:end;gap:20px;margin-top:16px"><div>${chip(t.grade, 25)}<div style="margin-top:14px">${facts(t.facts.slice(0, 3), 25)}</div></div><b class="f" style="font-size:104px;line-height:.9">${t.price}</b></div></div>
    <div class="foot" style="height:96px;padding:0 56px;font-size:28px"><span>We check it. 15-day warranty.</span><span>torontogadgets.com</span></div>`), out);
}
function video(i, pic, t, out, thumb) {
  const W = 1080, H = 1920;
  const top = `<div style="padding:150px 70px 0;display:flex;justify-content:space-between;align-items:center">${brandRow(42)}<span style="font-size:32px;font-weight:600">Laptop of the day</span></div>`;
  const big = (a, b, s = 116) => `<h1 style="padding:64px 70px 0;font-size:${s}px">${esc(a)}<i>${esc(b)}</i></h1>`;
  const name = `<h2 style="padding:56px 70px 0;font-size:84px">${esc(i.name)}</h2>`;
  const checks = t.tested ? ["We went looking for it", "We tested it by hand", "We tell you its real condition", "15-day warranty"] : ["We went looking for it", "We checked it ourselves", "Fixed, clear price", "15-day warranty"];
  const scenes = [
    [2.6, `${top}${big(t.hook, t.hook2)}${art(pic, "width:880px;height:760px;margin:90px auto 0")}`],
    [3.2, `${top}${name}${art(pic, "width:780px;height:560px;margin:60px auto 50px")}<div style="padding:0 70px">${facts(t.facts, 46)}</div>`],
    [3.2, `${top}${big("We did", "the hard part.")}<div style="display:grid;gap:28px;padding:80px 70px 0">${checks.map((c) => `<div style="display:flex;gap:30px;align-items:center;background:#f3e6c4;border-radius:30px;padding:34px 36px;font-size:52px;font-weight:600"><b style="flex:none;width:72px;height:72px;border-radius:50%;background:#2f6b48;color:#fff;display:grid;place-items:center;font-size:44px">✓</b>${esc(c)}</div>`).join("")}</div>`],
    [3.4, `${top}${name}${art(pic, "width:700px;height:480px;margin:50px auto 40px")}<div style="text-align:center"><b class="f" style="font-size:190px;display:block">${t.price}</b><div style="margin:26px 0 40px">${chip(t.grade, 44)}</div><p class="f" style="font-size:74px">(437) 237-6895</p><p style="font-size:50px;font-weight:600;margin-top:18px">torontogadgets.com</p><p style="font-size:38px;margin-top:18px">Free pickup in Toronto, or shipped across Canada</p></div>`],
  ];
  const pngs = scenes.map(([, b], n) => shot(`v${n}`, W, H, b));
  jpg(pngs[0], thumb);
  const F = 0.35;
  let at = 0, last = "z0", chain = scenes.map(([d], n) => `[${n}:v]scale=2160:-1,zoompan=z='1+0.035*on/${Math.round(d * 30)}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=${Math.round(d * 30)}:s=${W}x${H}:fps=30[z${n}];`).join("");
  for (let n = 1; n < scenes.length; n++) { at += scenes[n - 1][0] - F; chain += `[${last}][z${n}]xfade=transition=${n % 2 ? "slideleft" : "fade"}:duration=${F}:offset=${at.toFixed(2)}[x${n}];`; last = `x${n}`; }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...pngs.flatMap((p) => ["-i", p]), "-filter_complex", `${chain}[${last}]format=yuv420p[v]`, "-map", "[v]", "-c:v", "libx264", "-crf", "30", "-preset", "medium",
    "-metadata", `title=${i.name}, ${t.price}`, "-metadata", "artist=Toronto Gadgets", "-movflags", "+faststart", out]);
}

for (const d of ["public/share", "public/daily"]) mkdirSync(d, { recursive: true });
const list = {};
let made = 0;
for (const i of items) {
  const pic = i.sku && (await picture(i));
  if (!pic) { if (i.sku && old[i.sku]) list[i.sku] = old[i.sku]; continue; }
  const m = (list[i.sku] = { ...(old[i.sku] || {}) });
  if (want.length && !want.includes(i.sku)) { if (!m.share) delete list[i.sku]; continue; }
  const pics = [i.float || i.image];
  const share = `/share/${i.sku}-${code("share", i.name, i.specs, i.condition, i.stock ? i.price : 0, pics)}.jpg`;
  if (!existsSync(`public${share}`)) { shareCard(i, pic, `public${share}`); made++; }
  m.share = share;
  if (canFeature(i)) {
    const t = story(i), base = `/daily/${i.sku}-${code("daily", i.name, t, pics)}`;
    if (!existsSync(`public${base}.mp4`)) { postCard(i, pic, t, `public${base}.jpg`); video(i, pic, t, `public${base}.mp4`, `public${base}-v.jpg`); made++; }
    Object.assign(m, { card: `${base}.jpg`, cardBytes: statSync(`public${base}.jpg`).size, video: `${base}.mp4`, thumb: `${base}-v.jpg`, seconds: 11 });
  }
  console.log(i.sku, i.name);
}
// Files of an old price or a removed product go away.
const keep = new Set(Object.values(list).flatMap((m) => [m.share, m.card, m.video, m.thumb]));
if (!want.length) for (const d of ["share", "daily"]) for (const f of readdirSync(`public/${d}`)) if (!keep.has(`/${d}/${f}`)) rmSync(`public/${d}/${f}`);
writeFileSync(listFile, `${JSON.stringify(list, null, 1)}\n`);
rmSync(tmp, { recursive: true, force: true });
console.log(`laptop-media: ${made} made, ${Object.keys(list).length} products listed`);
