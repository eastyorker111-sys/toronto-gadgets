// The laptop shop in Chinese (/zh/hans simplified, /zh/hant traditional). Shared by the pages, the two
// Chinese Google feeds and the tests. Same idea as french.mjs: Google only accepts a Chinese product list
// when the product page, cart and policies are in Chinese too.
// Every text is written once as [simplified, traditional]; pick(script, pair) chooses.
// Traditional wording is the one Toronto's Cantonese speakers use (手提電腦, 保養), as on /languages/chinese-traditional.
// Words come from the listing's own facts, never guessed: a spec that can't be said in Chinese is left out.
import { isLaptop, readSpecs } from "./specs.mjs";

export const SITE = "https://torontogadgets.com";
export const SCRIPTS = ["hans", "hant"];
/** Language codes: for the page, and for Google ("Chinese" and "Traditional Chinese" are two lists there). */
export const ZH_CODE = { hans: "zh-Hans", hant: "zh-Hant" };
export const pick = (script, pair) => pair[script === "hant" ? 1 : 0];
export const chineseItems = (items) => items.filter((i) => isLaptop(i) && i.price > 0);
export const zhPath = (script, item) => `/zh/${script}/laptops/${item.slug}`;

const GEN = (n) => `第 ${n} 代`;
export const zhName = (name, script) => name
  .replace(/ ?\((\d+)(?:st|nd|rd|th) Gen\)/gi, (_, n) => `（${GEN(n)}）`)
  .replace(/(\d+)-inch\b/gi, pick(script, ["$1 英寸", "$1 吋"]))
  .replace(/\bPlatinum\b/g, pick(script, ["铂金色", "鉑金色"]));

const WORDS = {
  black: ["黑色", "黑色"], platinum: ["铂金色", "鉑金色"], silver: ["银色", "銀色"], blue: ["蓝色", "藍色"], sandstone: ["砂岩色", "砂岩色"],
  "space grey": ["深空灰", "太空灰"], "with mouse": ["附鼠标", "附滑鼠"], "with keyboard": ["附键盘", "附鍵盤"],
  "intel graphics": ["Intel 集成显卡", "Intel 內置顯示晶片"], touch: ["触控屏", "觸控螢幕"],
};
const ENGLISH = /\b(with|touch|black|white|cores|screen|gen|graphics|battery|keyboard|mouse|new|and|included|charger|free|box|setup|storage|memory|of|for)\b/i;
/** One spec in Chinese, or "" when it isn't one we know how to say. */
export function zhSpec(spec, script) {
  const known = WORDS[spec.toLowerCase()];
  if (known) return pick(script, known);
  const s = spec
    .replace(/(\d+) ?GB RAM\b/i, pick(script, ["$1 GB 内存", "$1 GB 記憶體"]))
    .replace(/(\d+) ?(GB|TB) SSD\b/i, pick(script, ["$1 $2 固态硬盘", "$1 $2 固態硬碟"]))
    .replace(/ ?\((\d+)(?:st|nd|rd|th) gen\)/i, (_, n) => `（${GEN(n)}）`).replace(/(\d+)(?:st|nd|rd|th) gen\b/i, (_, n) => GEN(n))
    .replace(/convertible touch\b/i, pick(script, ["可翻转触控屏", "可翻轉觸控螢幕"])).replace(/\btouch\b/i, pick(script, WORDS.touch))
    .replace(/^model /i, pick(script, ["型号 ", "型號 "])).replace(/(\d{3,}) x (\d{3,})/, "$1 × $2");
  return ENGLISH.test(s) ? "" : s;
}
export const zhSpecs = (item, script) => item.specs.map((s) => zhSpec(s, script)).filter(Boolean);

const GRADES = {
  Excellent: ["A", ["成色极佳", "狀況極佳"], ["二手，接近新机。一臂之外看不到痕迹，屏幕干净，电池健康度 80% 或以上。", "二手，接近新機。一臂之外看不到痕跡，螢幕乾淨，電池健康度 80% 或以上。"]],
  Good: ["B", ["成色良好", "狀況良好"], ["二手，轻微使用痕迹。外壳或底部有小划痕，屏幕干净，电池健康度 70% 或以上。", "二手，輕微使用痕跡。外殼或底部有細小刮痕，螢幕乾淨，電池健康度 70% 或以上。"]],
  Fair: ["C", ["成色一般", "狀況一般"], ["二手，痕迹明显，价格最低。有明显划痕或按键磨亮，功能完全正常，电池健康度 60% 或以上。", "二手，痕跡明顯，價錢最低。有明顯刮痕或按鍵磨亮，功能完全正常，電池健康度 60% 或以上。"]],
};
/** Condition in Chinese: { label, text, tested }. */
export function zhCondition(condition, script) {
  const p = (pair) => pick(script, pair);
  const g = condition?.startsWith("Tested") && GRADES[/\((\w+)\)\s*$/.exec(condition)?.[1]];
  if (g) return { label: `${g[0]} ${p(["级", "級"])} · ${p(g[1])}`, text: p(g[2]) + p(["已全面检测，价格按成色而定。", "已全面檢測，價錢按狀況而定。"]), tested: true };
  if (condition === "Open box") return { label: p(["已开箱", "已開盒"]), text: p(["包装已打开，机器未使用或几乎未使用。", "包裝已打開，機器未使用或幾乎未使用。"]), tested: false };
  return { label: "全新", text: p(["未拆封，从未使用。", "未拆封，從未使用。"]), tested: false };
}

const KIND = { Workstations: ["移动工作站", "流動工作站"], "2-in-1 & tablets": ["二合一笔记本电脑", "二合一手提電腦"] };
export const zhKind = (item, script) => pick(script, KIND[item.category] || ["笔记本电脑", "手提電腦"]);
const USE = {
  Workstations: ["适合设计、CAD、3D 和大型项目的移动工作站。", "適合設計、CAD、3D 及大型項目的流動工作站。"],
  "2-in-1 & tablets": ["带触控屏的二合一电脑，上学、上班、外出都方便。", "附觸控螢幕的二合一電腦，上學、上班、外出都方便。"],
};
export const zhUse = (item, script) => pick(script, USE[item.category] || ["商务笔记本电脑，适合上学、办公和家用。", "商務手提電腦，適合上學、辦公及家用。"]);

/** Facts for the tiles and for Google: [label, value]. */
export function zhFacts(item, script) {
  const s = readSpecs(item), p = (pair) => pick(script, pair);
  const size = (n) => (n >= 1024 ? `${n / 1024} TB` : `${n} GB`);
  return [
    [p(["处理器", "處理器"]), s.cpu ? zhSpec(s.cpu, script) : ""],
    [p(["内存", "記憶體"]), s.ram ? `${s.ram} GB` : ""],
    [p(["存储", "儲存空間"]), s.storage ? `${size(s.storage)} ${p(["固态硬盘", "固態硬碟"])}` : ""],
    [p(["显卡", "顯示卡"]), s.graphics === "Built into the chip" ? p(["集成在芯片内", "內置於晶片"]) : s.graphics ? zhSpec(s.graphics, script) : ""],
    [p(["屏幕", "螢幕"]), s.screen ? `${s.screen} ${p(["英寸", "吋"])}${s.touch ? p(["，触控", "，觸控"]) : ""}` : ""],
  ].filter(([, v]) => v);
}
export function zhTitle(item, script) {
  const c = zhCondition(item.condition, script);
  return [`${c.tested ? "二手 " : ""}${zhName(item.name, script)} ${zhKind(item, script)}`.replace("） ", "）"), zhSpecs(item, script).slice(0, 3).join("，"), c.label].filter(Boolean).join("，").slice(0, 150);
}
export const zhNote = (item, script) => (item.photoNote ? pick(script, ["图片仅供参考，显示的是相似型号。可向我们索取这台机器的实拍照片。", "圖片只供參考，顯示的是相似型號。可向我們索取這部機的實拍相片。"]) : "");
export const zhWarranty = (script) => pick(script, ["Toronto Gadgets 15 天保修：如有重大故障，我们维修、更换或退款。", "Toronto Gadgets 15 天保養：如有重大故障，我們維修、更換或退款。"]);
export function zhDescription(item, script) {
  const c = zhCondition(item.condition, script), specs = zhSpecs(item, script), p = (pair) => pick(script, pair);
  return [
    `${zhName(item.name, script)}。${zhUse(item, script)}`, specs.length ? `${p(["配置", "規格"])}：${specs.join("，")}。` : "",
    `${p(["成色", "狀況"])}：${c.label}。${c.text}`, zhNote(item, script), zhWarranty(script),
    p(["加拿大邮政寄送全加拿大，附追踪号码；也可在多伦多免费自取。", "加拿大郵政寄送全加拿大，附追蹤號碼；亦可在多倫多免費自取。"]),
    p(["由 Toronto Gadgets 出售。我们是独立经销商，与品牌方没有关联。", "由 Toronto Gadgets 出售。我們是獨立經銷商，與品牌方沒有關聯。"]),
  ].filter(Boolean).join("").slice(0, 5000);
}
export const zhHighlights = (item, script) => [
  pick(script, zhCondition(item.condition, script).tested ? ["上架前在多伦多逐台人工检测", "上架前在多倫多逐部人手檢測"] : ["发货前经我们检查", "寄出前經我們檢查"]),
  pick(script, ["Toronto Gadgets 15 天保修，涵盖重大故障", "Toronto Gadgets 15 天保養，涵蓋重大故障"]),
  pick(script, ["加拿大邮政寄送全加拿大，附追踪号码", "加拿大郵政寄送全加拿大，附追蹤號碼"]),
  zhSpecs(item, script).slice(0, 4).join("，"),
].filter(Boolean).map((h) => h.slice(0, 150));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const feedFile = (script) => `google-shopping-feed-${ZH_CODE[script].toLowerCase()}.xml`;
/** A Chinese Google feed, made from the finished English one so that prices, stock, shipping and product
 * codes are always the same. Only the words and the link change. */
export function chineseFeed(xml, items, script) {
  const p = (pair) => pick(script, pair);
  const bySku = new Map(chineseItems(items).map((i) => [esc(i.sku || i.id), i]));
  const head = xml.slice(0, xml.indexOf("  <item>"))
    .replace(/<title>[^<]*<\/title>/, `<title>Toronto Gadgets ${p(["笔记本电脑", "手提電腦"])}</title>`)
    .replace(/<link>[^<]*<\/link>/, `<link>${SITE}/zh/${script}/laptops</link>`)
    .replace(/<description>[^<]*<\/description>/, `<description>${p(["Toronto Gadgets 检测过的二手笔记本电脑和全新笔记本电脑。", "Toronto Gadgets 檢測過的二手手提電腦及全新手提電腦。"])}</description>`);
  const put = (tag, text) => (s) => s.replace(new RegExp(`<${tag}>[^<]*</${tag}>`), () => `<${tag}>${esc(text)}</${tag}>`);
  const rows = (xml.match(/ {2}<item>[\s\S]*?<\/item>/g) || []).flatMap((row) => {
    const i = bySku.get(/<g:id>([^<]*)</.exec(row)?.[1]);
    if (!i) return [];
    const facts = zhFacts(i, script).map(([k, v]) => `    <g:product_detail><g:section_name>${p(["配置", "規格"])}</g:section_name><g:attribute_name>${k}</g:attribute_name><g:attribute_value>${esc(v)}</g:attribute_value></g:product_detail>\n`);
    const points = zhHighlights(i, script).map((h) => `    <g:product_highlight>${esc(h)}</g:product_highlight>\n`);
    // English-only lines go out; Chinese ones go in front of the shipping lines.
    const bare = row.replace(/ *<g:product_detail>[\s\S]*?<\/g:product_detail>\n?/g, "").replace(/ *<g:(product_highlight|promotion_id|short_title|custom_label_\d|structured_title|structured_description|color|question_and_answer)>[\s\S]*?<\/g:\1>\n?/g, "");
    return [[put("title", zhTitle(i, script)), put("description", zhDescription(i, script)), put("link", SITE + zhPath(script, i)), put("g:product_type", p(["笔记本电脑", "手提電腦"]))]
      .reduce((s, f) => f(s), bare)
      .replaceAll("<g:service>Canada Post tracked</g:service>", `<g:service>${p(["加拿大邮政（可追踪）", "加拿大郵政（可追蹤）"])}</g:service>`)
      .replace(/(<\/g:product_type>\n)/, (m) => m + facts.join("") + points.join(""))];
  });
  return `${head}${rows.join("\n")}\n</channel>\n</rss>\n`;
}

/** Keeps the Chinese shop pages in the sitemap, one line each. */
export function sitemapWithChinese(sitemap, items, day) {
  const lines = sitemap.split("\n").filter((l) => !l.includes(`${SITE}/zh/`));
  const line = (path, pri) => `  <url><loc>${SITE}${path}</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq><priority>${pri}</priority></url>`;
  lines.splice(lines.findIndex((l) => l.includes("</urlset>")), 0, ...SCRIPTS.flatMap((s) => [
    line(`/zh/${s}/laptops`, "0.8"), line(`/zh/${s}/warranty`, "0.3"), line(`/zh/${s}/terms`, "0.3"), ...chineseItems(items).map((i) => line(zhPath(s, i), "0.6"))]));
  return lines.join("\n");
}
