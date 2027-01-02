// Reads a list of computers and compares each one with our own listings (used by worker/buying.ts).
// Everything here is plain arithmetic on the numbers it is given. The owner's own settings live in the
// database, never in this file.
import { isComputer, readSpecs, sizeLabel } from "./specs.mjs";
import { fitOf } from "./upgrades.mjs";

// ---------- 1. Which model is it? ----------
// Each model gets a key (the same words in a seller's list and in our shop give the same key), a class
// and the year of its processor family, so that models we don't list can be compared with the closest ones.

const T = (from, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, from + i]));
const LENOVO_GEN = {
  t14: T(2020, 7), t14s: T(2020, 7), p14s: T(2020, 7), l14: T(2020, 7), l15: T(2020, 4), t15: T(2020, 2), t15p: T(2020, 3), p15s: T(2020, 2), x13: T(2020, 7), x13s: { 1: 2022 }, l13: T(2020, 6),
  p15: T(2020, 2), p17: T(2020, 2), p15v: T(2020, 3), t16: T(2022, 4), p16s: T(2022, 4), l16: T(2024, 2), p16: { 1: 2022, 2: 2023, 3: 2025 }, p16v: T(2023, 3), p1: T(2018, 8),
  e14: { 1: 2020, 2: 2021, 3: 2021, 4: 2022, 5: 2023, 6: 2024, 7: 2025 }, e15: { 1: 2020, 2: 2021, 3: 2021, 4: 2022 }, e16: T(2023, 3),
  "x1 carbon": T(2013, 13), "x1 yoga": T(2016, 9), "x1 nano": T(2021, 3), "x1 extreme": T(2018, 5), "x1 titanium": { 1: 2021 }, "x1 2-in-1": { 9: 2024, 10: 2025 },
};
const LENOVO_WS = /^(p1|p15|p17|p15v|p16|p16v|t15p|x1 extreme)$/;
const HP_GEN = { 1: 2013, 2: 2015, 3: 2016, 4: 2017, 5: 2018, 6: 2019, 7: 2020, 8: 2021, 9: 2022, 10: 2023, 11: 2024, 12: 2025 };
const SURFACE = {
  pro: { 3: 2014, 4: 2015, 5: 2017, 6: 2018, 7: 2020, 8: 2021, 9: 2022, 10: 2024, 11: 2024 },
  laptop: { 1: 2017, 2: 2017, 3: 2020, 4: 2021, 5: 2022, 6: 2024, 7: 2024, 8: 2026 },
  book: { 1: 2015, 2: 2017, 3: 2020 }, go: { 1: 2018, 2: 2020, 3: 2021, 4: 2023 }, "laptop go": { 1: 2020, 2: 2021, 3: 2022 }, "laptop studio": { 1: 2021, 2: 2023 },
};
const DELL_TENS = { 5: 2014, 6: 2015, 7: 2016, 8: 2017, 9: 2018, 0: 2019, 1: 2020, 2: 2021, 3: 2022, 4: 2023 };

/** One spelling for everything: lower case, plain quotes, "Gen 2" and "G2" both become "g2". */
export const tidy = (s) => String(s || "").toLowerCase().replace(/[″“”]/g, '"').replace(/[’]/g, "'").normalize("NFKC").replace(/[®™]/g, " ")
  .replace(/\bgeneration\b/g, "gen").replace(/\bgen[\s.-]*(\d{1,2})\b/g, "g$1").replace(/\bg\s(\d{1,2})\b/g, "g$1").replace(/\s+/g, " ").trim();

const model = (key, label, cls, year, at, extra) => ({ key, label, cls, year: year ?? null, at, ...extra });
const up = (s) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** Generation written after the model name: "g2", "2nd gen". Big ordinals are Intel's ("T14 11th gen"). */
function genAfter(rest, top) {
  const g = /^[\s,(-]*(?:(?:intel|amd|touch|2-in-1|yoga)[\s,)-]*)*(?:g(\d{1,2})\b|(\d{1,2})(?:st|nd|rd|th)\s*gen\b)/.exec(rest);
  const n = Number(g?.[1] || g?.[2]);
  return n && n <= top ? { n, len: g[0].length } : null;
}

function findLenovo(t) {
  let m = /\bx1[\s-]*(carbon|yoga|nano|extreme|titanium|2-in-1)\b(?:\s*yoga)?/.exec(t);
  const line = m ? `x1 ${m[1]}` : null;
  if (!m) m = /\b(t14s|t14|p14s|l14|l15|t15p|t15|p15s|p15v|p15|x13s|x13|l13|p17|t16|p16s|p16v|p16|l16|e14|e15|e16|p1)(?:\s*(g\d{1,2})\b|\b)/.exec(t);
  if (m) {
    const name = line || m[1], table = LENOVO_GEN[name];
    const head = m.index + (line ? m[0].length : m[1].length), rest = t.slice(head);
    const g = genAfter(rest, Math.max(...Object.keys(table).map(Number)));
    const flip = !line && /^[\s,(-]*(?:g\d{1,2}[\s,(-]*)?(yoga|2-in-1)\b/.test(rest) || (!line && /^[\s,(-]*(yoga|2-in-1)\b/.test(rest));
    const label = `ThinkPad ${up(name).replace("2-In-1", "2-in-1").replace(/S$/, "s")}${flip ? " 2-in-1" : ""}`;
    const make = (n) => model(`${name}${flip ? " 2in1" : ""} g${n}`, `${label} Gen ${n}`, LENOVO_WS.test(name) ? "workstation" : "business", table[n], [m.index, head + (g?.len || 0)], { touch2in1: flip || /yoga|2-in-1/.test(name) });
    if (g) return make(g.n);
    return { ...model("", label, "business", null, [m.index, head]), table, make, needs: "generation" };
  }
  m = /\b([txle])(\d)(\d)0([sp]?)\b/.exec(t) || /\b(p)([57])(\d)(s?)\b/.exec(t) || /\b(p)(4)(3)(s)\b/.exec(t);
  if (!m) return null;
  const ws = m[1] === "p";
  if (!ws && !/^[34589]/.test(m[2]) && m[1] !== "x") return null;
  const year = ws ? (m[1] === "p" && m[2] === "4" ? 2019 : 2016 + Number(m[3])) : 2010 + Number(m[3]);
  return model(m[0], `ThinkPad ${m[0].toUpperCase().replace(/S$/, "s")}`, ws && m[4] !== "s" ? "workstation" : "business", year, [m.index, m.index + m[0].length], { touch2in1: m[1] === "x" && m[2] === "3" && m[3] === "8" });
}

function findHp(t) {
  let m = /\bzbook\s*(?:(studio|fury|power|firefly|create)\s*)?(?:(14u|15u|15v|14|15|16|17)(?:\.\d)?(?:"|-?\s?inch| inch)?\s*)?(?:(studio|fury|power|firefly|create)\s*)?(?:x360\s*)?g(\d{1,2})\b/.exec(t);
  if (m) {
    const kind = m[1] || m[3] || "", size = m[2] || "", n = Number(m[4]);
    const big = size === "17" ? " 17" : "", plain = kind ? `${kind}${big}` : size;
    const light = kind === "firefly" || /u$/.test(size);
    return model(`zbook ${plain} g${n}`, `ZBook ${up(kind ? `${kind}${size ? ` ${size}` : ""}` : size)} G${n}`.replace(/(\d)U/, "$1u"), light ? "business" : "workstation", HP_GEN[n], [m.index, m.index + m[0].length]);
  }
  m = /\b(?:(elitebook|probook|elite|pro)\s*)?(x360\s*)?(1030|1040|[68][3-6][05]|7[45]5|4[345][05])\s*(x360\s*)?(?:aero\s*)?g(\d{1,2})\b(\s*x360)?/.exec(t);
  if (!m) return null;
  const n = Number(m[5]), flip = !!(m[2] || m[4] || m[6]), amd = /5$/.test(m[3]), low = /^[46]/.test(m[3]);
  return model(`${flip ? "x360 " : ""}${m[3]} g${n}`, `${low ? "ProBook" : "EliteBook"} ${flip ? "x360 " : ""}${m[3]} G${n}`, "business", HP_GEN[n], [m.index, m.index + m[0].length], { amd, low, touch2in1: flip });
}

function findDell(t) {
  let m = /\bdell\s+pro\s+(max\s+)?(1[346])(\s+(?:plus|premium))?\b/.exec(t) || /\bpro\s+(max)\s+(1[46])(\s+(?:plus|premium))?\b/.exec(t);
  if (m) { const k = `pro ${m[1] ? "max " : ""}${m[2]}${m[3] ? ` ${m[3].trim()}` : ""}`; return model(k, `Dell ${up(k)}`, m[1] ? "workstation" : "business", 2025, [m.index, m.index + m[0].length]); }
  m = /\b(latitude|lat|precision|prec)\s*(?:e|m|t)?(\d{4})\b(\s*(?:detachable|2-in-1))?/.exec(t) || /\b(dell)\s+(5[34]\d0|7[2-6]\d0)\b(\s*(?:detachable|2-in-1))?/.exec(t);
  if (!m) return null;
  const at = [m.index, m.index + m[0].length], num = m[2];
  if (/^prec/.test(m[1])) return /^(3[46]\d\d|58\d\d|7[89]\d\d)$/.test(num) ? model(`precision ${num}`, `Precision ${num} tower`, "desktop", null, at) : model(`precision ${num}`, `Precision ${num}`, "workstation", 2015 + Number(num[2]), at);
  const det = !!m[3] || (/^73[12]0$/.test(num) && /detachable/.test(t));
  return model(`latitude ${num}${det ? " detachable" : ""}`, `Latitude ${num}${det ? " Detachable" : ""}`, "business", DELL_TENS[num[2]], at, { low: num[0] === "3", touch2in1: det });
}

function findSurface(t) {
  const m = /\bsurface\s+(laptop studio|laptop go|pro|laptop|book|go)\b[\s,(-]*(?:g)?(\d{1,2})?(?:(?:st|nd|rd|th)\s*gen)?\b/.exec(t);
  if (!m) return null;
  const line = m[1], n = Number(m[2] || (/\b2017\b/.test(t) && line === "pro" ? 5 : 0));
  const at = [m.index, m.index + m[0].length], label = `Surface ${up(line)}`;
  if (!SURFACE[line][n]) return { ...model("", label, "surface", null, at), needs: "generation" };
  return model(`surface ${line} ${n}`, `${label} ${n}`, "surface", SURFACE[line][n], at, { line: `surface ${line}`, touch2in1: line === "pro" });
}

function findApple(t) {
  const m = /\b(macbook\s*(pro|air)|imac)\b/.exec(t);
  if (!m) return null;
  const line = m[2] ? `macbook ${m[2]}` : "imac", chip = /\bm([1-5])\s*(pro|max)?\b/.exec(t.slice(m.index));
  const size = /\b(1[3-6]|2[147])(?:\.\d)?(?:"|-?\s?inch| )/.exec(t.slice(m.index + m[0].length) + " ")?.[1] || "", year = Number(/\b(201\d|202\d)\b/.exec(t)?.[1]) || null;
  const what = chip ? `m${chip[1]}${chip[2] ? ` ${chip[2]}` : ""}` : line === "imac" ? String(year || "") : "intel";
  return model(`${line} ${size} ${what}`, `${up(line).replace("Macbook", "MacBook").replace("Imac", "iMac")} ${size ? `${size}″ ` : ""}${chip ? up(what) : year || "Intel"}`, "apple", chip ? 2019 + Number(chip[1]) : year, [m.index, m.index + m[0].length], { exactOnly: true });
}

function findOther(t) {
  const m = /\b(ideapad gaming \d|ideapad|legion|yoga|thinkbook|inspiron|vostro|xps|alienware|pavilion|envy|spectre|omen|victus|chromebook|vivobook|zenbook|expertbook|rog|tuf|aspire|swift|nitro|predator|travelmate|optiplex|prodesk|elitedesk|thinkcentre|thinkstation|latitude|precision|elitebook|probook|zbook|thinkpad)\b(?:\s*([a-z]{0,2}\d{1,4}[a-z]{0,2}))?/.exec(t);
  if (!m) return null;
  const business = /^(latitude|precision|elitebook|probook|zbook|thinkpad)$/.test(m[1]), name = /gaming/.test(m[1]) ? m[1] : m[0];
  return { ...model(business ? "" : name, up(name).replace("Ideapad", "IdeaPad").replace("Thinkpad", "ThinkPad").replace(/^Xps/, "XPS"), "other", null, [m.index, m.index + m[1].length], { exactOnly: true }), ...(business ? { needs: "model" } : {}) };
}

/** The model named in a line of text, or null. */
export function readModel(text) {
  const t = tidy(text);
  const brand = /\b(dell|latitude|precision)\b/.test(t) ? "dell" : /\b(hp|elitebook|probook|zbook)\b/.test(t) ? "hp" : "";
  const order = brand === "dell" ? [findDell, findOther] : brand === "hp" ? [findHp, findOther] : [findSurface, findApple, findLenovo, findHp, findDell, findOther];
  for (const f of order) { const r = f(t); if (r) return r; }
  return null;
}

// ---------- 2. Processor, memory, drive, condition, number of units and asking price ----------

const INTEL_YEAR = { 6: 2016, 7: 2017, 8: 2018, 9: 2019, 10: 2020, 11: 2021, 12: 2022, 13: 2023, 14: 2024 };
export function readChip(text) {
  const t = tidy(text);
  let m = /\bultra\s*([579])(?:\s*(\d)\d\d)?/.exec(t);
  if (m) return { maker: "intel", tier: Number(m[1]), year: m[2] ? 2023 + Number(m[2]) : 2024 };
  m = /\b(?:ryzen|r)\s*([3579])\b(?:\s*pro)?(?:\s*(\d)\d{3})?/.exec(t);
  if (m) return { maker: "amd", tier: Number(m[1]), year: m[2] ? { 2: 2018, 3: 2019, 4: 2020, 5: 2021, 6: 2022, 7: 2023, 8: 2024, 9: 2025 }[m[2]] || null : null };
  m = /\bi([3579])\b(?:[\s-]*(\d{4,5}))?/.exec(t);
  const said = /\b(\d{1,2})th\s*gen\b/.exec(t) || (m && !m[2] ? /\bi[3579][\s,-]*g?(\d{1,2})(?:th)?\b(?!\s*(?:gb|g\b|tb|\/|"))/.exec(t) : null);
  const d = m?.[2], gen = d ? Number(d.length === 5 || d[0] === "1" ? d.slice(0, 2) : d[0]) : said ? Number(said[1]) : null;
  if (m || (said && INTEL_YEAR[gen])) return { maker: "intel", tier: m ? Number(m[1]) : null, year: INTEL_YEAR[gen] || (gen && gen < 6 ? 2015 : null) };
  return { maker: /\bamd\b/.test(t) ? "amd" : null, tier: null, year: null };
}

const RAM = [4, 8, 12, 16, 20, 24, 32, 36, 40, 48, 64, 96, 128], DISK = [120, 128, 240, 250, 256, 480, 500, 512, 960, 1000];
const diskSize = (n) => (n <= 128 ? 128 : n <= 256 ? 256 : n <= 512 ? 512 : n <= 1024 ? 1024 : n);
/** Memory and drive in GB. Null means the seller didn't say; 0 means there is none. */
export function readMemory(text) {
  let t = tidy(text).replace(/\$\s*[\d,.]+/g, " ").replace(/\b(\d)\s*x\s*(\d{1,2})\s*gb\b/g, (_, a, b) => `${a * b}gb`).replace(/\b(\d{1,2})\s*gb?\s*(?:gpu|vram|graphics|nvidia|rtx|quadro|gddr\d)\b/g, " ").replace(/\b(?:rtx|quadro|nvidia|t\d{3,4}|a\d{4})[^,|\t;]{0,14}?\b\d{1,2}\s*gb\b(?!\s*(?:ram|ddr|mem))/g, " ");
  let ram = null, disk = null;
  const noRam = /\b(?:no|without|w\/o|less)\s*(?:ram|memory)\b/.test(t), noDisk = /\b(?:no|without|w\/o|less)\s*(?:(?:ram|memory)\s*(?:or|and|\/|&|,)\s*)?(?:ssd|hdd|hd|drive|storage|disk|hard drive)s?\b/.test(t);
  let m = /\b(\d{1,3})\s*gb?\s*(?:of\s*)?(?:ram|memory|mem|ddr\d\w*|lpddr\d\w*)\b/.exec(t) || /\b(?:ram|memory)\s*[:=]?\s*(\d{1,3})\s*gb?\b/.exec(t);
  if (m && RAM.includes(Number(m[1]))) { ram = Number(m[1]); t = t.replace(m[0], " "); }
  m = /\b(\d(?:\.\d)?)\s*tb?\b(?=\s*(?:ssd|nvme|hdd|m\.2|[,|;/)\t]|$|\s))/.exec(t);
  if (m && /t/.test(m[0])) { disk = Math.round(Number(m[1]) * 1024); t = t.replace(m[0], " "); }
  if (disk === null) { m = /\b(\d{3,4})\s*(?:gb?)?\s*(?:ssd|nvme|hdd|m\.2|emmc|pcie)\b/.exec(t) || /\b(?:ssd|nvme|storage|drive)\s*[:=]?\s*(\d{3,4})\s*(?:gb?)?\b/.exec(t); if (m && DISK.includes(Number(m[1]))) { disk = diskSize(Number(m[1])); t = t.replace(m[0], " "); } }
  // Pairs and bare sizes: "16/512", "16GB 256GB".
  if (ram === null || disk === null) {
    m = /\b(\d{1,3})\s*(?:gb?)?\s*[/+|,-]\s*(\d{3,4})\s*(?:gb?)?\b/.exec(t);
    if (m && ram === null && disk === null && RAM.includes(Number(m[1])) && DISK.includes(Number(m[2]))) { ram = Number(m[1]); disk = diskSize(Number(m[2])); }
    else {
      if (disk !== null && ram === null && (m = /\b(\d{1,3})\s*\/\s*(?=\s|$)/.exec(t)) && RAM.includes(Number(m[1]))) ram = Number(m[1]);
      for (const x of t.matchAll(/\b(\d{1,4})\s*gb?\b/g)) {
        const n = Number(x[1]);
        if (ram === null && RAM.includes(n) && n < 128) ram = n;
        else if (disk === null && DISK.includes(n)) disk = diskSize(n);
      }
    }
  }
  return { ram: noRam || (/\bno (?:ssd|hdd|drive)[^,;]{0,6}(?:or|and|\/|&)\s*ram/.test(t)) ? 0 : ram, disk: noDisk ? 0 : disk };
}

const LOCKED = /\b(?:bios|boot|firmware|admin|supervisor)[\s-]*(?:is\s*)?(?:pass(?:word)?[\s-]*)?(?:lock(?:ed)?|protected|password(?:ed)?)\b|\bcomputrace\b|\babsolute\b.{0,12}\b(?:lock|active)|\b(?:mdm|icloud|autopilot|intune|activation)\b(?!\s*(?:free|removed|cleared|off))|\bfor parts\b|\bparts only\b|\bas parts\b|\bno power\b|\bdoes(?:n't| not) (?:power|turn) on\b|\bdead\b|\bwater damage|\bliquid damage/;
const BROKEN = /\b(?:crack(?:ed)?|broken|damaged?|faulty|defective|not working|bad (?:screen|lcd|keyboard|battery|board|port)|no battery|dead battery|missing (?:keys?|battery|cover|screws?)|lines? on (?:the )?screen|white spots?|grade\s*[df]|swollen)\b/;
const NO_CHARGER = /\b(?:no|without|w\/o|less|missing)\s*(?:the\s*)?(?:chargers?|ac(?:\s*adapters?)?|adapters?|power (?:supply|supplies|adapters?|cords?))\b|\bchargers?\s*(?:not included|excluded|missing)\b/;
export const noCharger = (text) => NO_CHARGER.test(tidy(text));
export function readState(text) {
  const t = tidy(text).replace(/\bno (?:bios|mdm|icloud|computrace)(?: lock| password)?s?\b|\bnot? (?:bios )?locked\b|\bno (?:cracks?|damage|dead pixels?)\b|\bnot (?:cracked|broken|damaged)\b/g, " ");
  const locked = LOCKED.exec(t)?.[0] || "", broken = BROKEN.exec(t)?.[0] || "";
  const cond = /\bopen[\s-]*box\b/.test(t) ? "open" : /\b(?:like|as)[\s-]*new\b/.test(t) ? "used" : /\b(?:brand[\s-]*new|sealed|nib|bnib|new in box|factory new)\b|(?:^|[\s,|(])new(?=$|[\s,|)])/.test(t) ? "new" : "used";
  return { locked, broken, cond };
}

const num = (s) => Number(String(s).replace(/,/g, ""));
/** Units and asking price (dollars each) from free text, after the model and sizes are taken out. */
function readDeal(raw, m) {
  let t = tidy(raw), qty = null, price = null, lot = false;
  let r = /\$\s*(\d{1,3}(?:,\d{3})+|\d{2,6})(?:\.(\d{2}))?|\b(\d{1,3}(?:,\d{3})+|\d{2,5})(?:\.(\d{2}))?\s*(?:\$|cad\b|dollars?\b|each\b|ea\b|per unit\b|\/\s*(?:each|ea|unit|pc)\b)|@\s*(\d{2,5})\b/.exec(t);
  if (r) {
    price = num(r[1] || r[3] || r[5]) + Number(`0.${r[2] || r[4] || 0}`);
    const after = t.slice(r.index + r[0].length, r.index + r[0].length + 24);
    lot = /^\s*(?:cad)?\s*(?:for\s*(?:all|everything|the (?:lot|whole))|total|takes? (?:it )?all|lot\b|all\b)/.test(after) || /\b(?:total|lot price|all for)\s*[:=]?\s*$/.test(t.slice(0, r.index));
    t = t.slice(0, r.index) + " " + t.slice(r.index + r[0].length);
  }
  if (m) t = tidy(raw).slice(0, m.at[0]).concat(" ~ ", tidy(raw).slice(m.at[1])).replace(r?.[0] ?? "\u0000", " ");
  const q = /\b(?:qty|quantity|units?|pcs)\s*[:=.]?\s*(\d{1,3})\b/.exec(t) || /\b(\d{1,3})\s*(?:pcs?|pieces?|units?|qty|available|laptops)\b/.exec(t) || /(?:^|\s)x\s?(\d{1,3})\b(?!\s*gb)/.exec(t) || /(?:^|\s|\()(\d{1,3})\s?x(?=\s)/.exec(t) || /^[\s•*-]*(\d{1,2})\s*(?:-|–|\))?\s+(?=[a-z~])/.exec(t) || /\(\s*(\d{1,3})\s*\)/.exec(t);
  if (q && Number(q[1]) > 0) { qty = Number(q[1]); t = t.replace(q[0], " "); }
  if (price === null) { const end = /(?:^|[\s,|-])(\d{2,4})\s*$/.exec(t); if (end && Number(end[1]) >= 50 && (!DISK.includes(Number(end[1])) || readMemory(t.slice(0, end.index)).disk !== null)) price = Number(end[1]); }
  return { qty, price, lot };
}

// ---------- 3. Turning a pasted text or a spreadsheet into rows ----------

const HEAD = {
  qty: /^(qty|quantity|units?|count|pcs|#? ?of units|q'?ty)\.?$/, price: /price|asking|^ask$|cost|^cad$|^\$$|each/, ram: /^(ram|memory|mem)\b/, disk: /^(ssd|hdd|storage|drive|hard ?drive|disk|hd)\b/,
  chip: /^(cpu|processor|proc|chip)\b/, cond: /^(condition|grade|cosmetic|state|notes?|comments?|remarks|issues?|defects?)\b/, model: /model|description|product|^item$|^item name|^name$|title|laptop|device/, brand: /^(brand|make|manufacturer|mfg|oem)\b/,
  skip: /serial|s\/n|service tag|asset|^id$|^no\.?$|^#$|item ?(id|no|#)|imei|sku|date|total|location|link/,
};
function splitLine(line, sep) {
  const out = []; let cell = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cell += c; i++; } else q = false; } else cell += c; }
    else if (c === '"' && !cell.trim()) { q = true; cell = ""; }
    else if (c === sep) { out.push(cell.trim()); cell = ""; }
    else cell += c;
  }
  return [...out, cell.trim()];
}
function headerOf(cells) {
  const map = {}; let hits = 0;
  cells.forEach((c, i) => {
    const t = tidy(c);
    if (!t || t.length > 40 || /\d{2}/.test(t)) return;
    for (const k of ["skip", "qty", "ram", "disk", "chip", "cond", "brand", "price", "model"]) if (HEAD[k].test(t)) { if (k !== "skip") { if (map[k] === undefined) map[k] = i; hits++; } else (map.skip ||= []).push(i); return; }
  });
  return hits >= 2 && map.model !== undefined ? map : null;
}
const MAX_ROWS = 400;
/** One entry per line: { raw, text, qty, price, lot, ram, disk }. */
export function readRows(input) {
  const lines = String(input || "").replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/[\s,|]+$/, "")).filter((l) => l.trim());
  const rows = []; let head = null, sep = "";
  for (const line of lines) {
    if (rows.length >= MAX_ROWS) break;
    let fresh = null;
    for (const s of ["\t", ",", ";", "|"]) { if (!line.includes(s)) continue; fresh = headerOf(splitLine(line, s)); if (fresh) { head = fresh; sep = s; break; } }
    if (fresh) continue;
    const cells = head && line.includes(sep) ? splitLine(line, sep) : null;
    if (!cells) { rows.push({ raw: line.trim().replace(/\t+/g, " | "), text: line.replace(/\t+/g, " , ") }); continue; }
    const at = (k) => (head[k] === undefined ? "" : cells[head[k]] || "");
    const size = (v, kind) => { if (/^\s*(no|none|n\/a|0|-)\b/i.test(v)) return 0; const n = num(/[\d.]+/.exec(v)?.[0] || ""); if (!n) return null; if (kind === "ram") return RAM.includes(n) ? n : null; return /t/i.test(v) || n < 9 ? Math.round(n * 1024) : diskSize(n); };
    const text = cells.filter((_, i) => i !== head.qty && i !== head.price && !(head.skip || []).includes(i)).join(" , ");
    rows.push({ raw: cells.filter((c, i) => c && !(head.skip || []).includes(i) && i !== head.qty && i !== head.price).join(" | "), text: `${at("brand")} ${at("model")} , ${text}`, table: true,
      qty: at("qty") ? Math.round(num(/[\d,]+/.exec(at("qty"))?.[0] || "")) || null : null, price: at("price") ? num(/[\d,]+(?:\.\d+)?/.exec(at("price"))?.[0] || "") || null : null,
      ...(at("ram") ? { ram: size(at("ram"), "ram") } : {}), ...(at("disk") ? { disk: size(at("disk"), "disk") } : {}) });
  }
  return { rows, more: lines.length > MAX_ROWS };
}

/** Everything we can tell about one line, or null when it names no computer. */
export function readUnit(row) {
  const m = readModel(row.text);
  if (!m) return null;
  const t = tidy(row.text), rest = `${t.slice(0, m.at[0])} , ${t.slice(m.at[1])}`;
  const chip = readChip(rest), mem = readMemory(rest), deal = row.table ? { qty: row.qty, price: row.price, lot: false } : readDeal(row.text, m);
  let found = m;
  // "T14 i5-1145G7" names the generation through its processor.
  if (m.table && chip.year) { const n = Object.keys(m.table).find((k) => m.table[k] === chip.year); if (n) found = m.make(Number(n)); }
  const qty = Math.min(999, deal.qty || 1), ask = deal.price === null || deal.price === undefined ? null : Math.round((deal.lot ? deal.price / qty : deal.price) * 100);
  const size = Number(/\b(1[2-7](?:\.\d)?)\s*(?:"|-?\s?inch)/.exec(rest)?.[1]) || null;
  return {
    raw: row.raw, qty, ask, model: found, chip: { ...chip, maker: chip.maker || (found.amd ? "amd" : null) }, year: found.year || chip.year || null,
    ram: row.ram !== undefined ? row.ram : mem.ram, disk: row.disk !== undefined ? row.disk : mem.disk, size, touch: /\btouch/.test(t), ...readState(row.text), noCharger: noCharger(row.text),
  };
}

// ---------- 4. The most to pay ----------

/** Which part of the money stays with the card company on a website sale, in cents. Tax is charged on top of the price and the fee applies to both. */
const cardFee = (price, s) => Math.round(price * (1 + s.tax / 100) * (s.cardPercent / 100) + s.cardFixed * 100);
/** What is left to pay the seller if it sells at `price` (cents). */
export function ceiling(price, s, extras = 0) { return price - Math.round(price * s.margin / 100) - cardFee(price, s) - Math.round(s.other * 100) - extras; }

/** Our listings, read once per request. */
export function readShop(items) {
  return items.filter(isComputer).map((item) => {
    const m = readModel(/macbook/i.test(item.name) ? `${item.name} ${item.specs.join(" ")}` : item.name), sp = readSpecs(item), chip = readChip(`${item.specs.join(" , ")}`);
    if (!m) return null;
    return { item, model: m, ram: sp.ram, disk: sp.storage, chip: { ...chip, maker: chip.maker === "amd" || /\bamd\b/i.test(item.name) ? "amd" : "intel" }, year: m.year || chip.year, size: sp.screen, touch: /touch/i.test(item.specs.join(" ")), cond: item.condition === "New" ? "new" : item.condition === "Open box" ? "open" : "used" };
  }).filter((x) => x && x.model.key);
}

// Models whose memory is on sticks (so it can be added), besides the ones already listed in upgrades.mjs.
const STICKS = /^(t4[678]0p?|t5[678]0p?|l[45][6789]0|e[45][6789]0|p5[0123]|p7[0123]|p15|p17|p15v|p16|p16v|t15p|l14|l15|e14|e15|e16|p1|latitude 5[3-5][0-4]\d|latitude 3[45]\d\d|precision [3]5\d\d|precision 5[5-7]\d\d|(4[345]0|6[45]0|8[45]0) g[5-9]|8[45]0 g10|zbook (studio|fury|power|15|17)?)\b/;
function memoryKind(m) {
  const fit = fitOf({ name: m.label });
  return fit ? fit.ram.kind : STICKS.test(m.key) ? "slots" : "unknown";
}
/** Memory type by age. Where a year had both, this takes the dearer one. */
const ddr = (u) => (u.year >= 2022 && !/^(t14 g3|latitude 5[45]30)$/.test(u.model.key) ? "ddr5" : "ddr4");
const step = (table, want) => { const k = Object.keys(table).map(Number).sort((a, b) => a - b).find((n) => n >= want); return k ? table[k] * 100 : null; };

/** Parts needed to bring a unit up to a listing's memory and drive: { cost, list } or null when it can't be done. */
function partsFor(u, like, s) {
  const list = []; let cost = 0;
  const ram = u.ram ?? null, disk = u.disk ?? null, kind = memoryKind(u.model);
  if (like.ram && ram !== null && ram < like.ram) {
    // Part soldered, part on a stick: only 8 to 16 is sure to work without opening it.
    if (!(kind === "slots" || (kind === "fixedPlusOne" && ram === 8 && like.ram === 16))) return null;
    const c = step(s.parts[ddr(u)], kind === "fixedPlusOne" ? 8 : like.ram);
    if (c === null) return null;
    cost += c; list.push(`${like.ram} GB memory`);
  }
  if (like.disk && disk !== null && disk < like.disk) {
    const c = step(s.parts.ssd, like.disk);
    if (c === null || u.model.cls === "apple") return null;
    cost += c; list.push(`${sizeLabel(like.disk)} SSD`);
  }
  return { cost, list };
}

const rank = { used: 0, open: 1, new: 2 };
const tierOk = (u, x) => !u.chip.tier || !x.chip.tier || x.chip.tier <= u.chip.tier;
const cut = (price, s, times = 1) => Math.round(price * (1 - s.closeCut / 100) ** times);

const lowest = (a) => a.reduce((b, x) => (!b || x.price < b.price ? x : b), null);

/** Our listings of this very model, as { how, list: [{ x, price }] }, or null. */
function sameModel(u, shop, s) {
  const same = shop.filter((x) => x.model.key === u.model.key && (!u.size || !x.size || Math.abs(x.size - u.size) < 0.8));
  const list = same.filter((x) => tierOk(u, x)), maker = (x) => !u.chip.maker || x.chip.maker === u.chip.maker;
  const fair = list.filter((x) => rank[x.cond] <= rank[u.cond] && maker(x));
  if (fair.length) return { how: "same", list: fair.map((x) => ({ x, price: x.item.price })) };
  if (list.length) return { how: list.some(maker) ? "newer" : "chip", list: list.map((x) => ({ x, price: cut(x.item.price, s, 1 + (rank[x.cond] > rank[u.cond] && !maker(x) ? 1 : 0)) })) };
  const slowest = lowest(same.map((x) => ({ x, price: cut(x.item.price, s) })));
  return slowest && { how: "faster", list: [slowest] };
}

/** The closest models we sell, always erring low: the cheapest used one of the same age or the next older,
 * and never more than a newer one would suggest. */
function closest(u, shop, s) {
  if (u.model.exactOnly || !u.year || ["other", "desktop", "apple"].includes(u.model.cls)) return null;
  const low = u.model.low ? 1 : 0;
  const pool = shop.filter((x) => x.cond === "used" && x.year && x.model.cls === u.model.cls && x.model.key !== u.model.key && (!u.model.line || x.model.line === u.model.line)
    && (u.model.touch2in1 || !x.model.touch2in1) && tierOk(u, x) && partsFor(u, x, s));
  const older = pool.filter((x) => x.year <= u.year), last = Math.max(...older.map((x) => x.year));
  const a = lowest(older.filter((x) => x.year === last).map((x) => ({ x, price: cut(x.item.price, s, 1 + low) })));
  const b = lowest(pool.filter((x) => x.year > u.year).map((x) => ({ x, price: cut(x.item.price, s, x.year - u.year + 1 + low) })));
  const best = lowest([a, b].filter(Boolean));
  return best && { how: "close", list: [best] };
}

const nameOf = (x) => x.item.name.replace(/^(Lenovo|Dell|HP|Microsoft|Apple) (?=ThinkPad|Latitude|Precision|EliteBook|ZBook|Elite|Surface|MacBook|iMac)/, "");

/** The answer for one unit. `status`: ok (a number), ask (something must be known first), skip (don't buy), none (we sell nothing like it). */
export function judge(u, shop, s, perUnit = 0, allNoCharger = false) {
  const base = { raw: u.raw, name: u.model.label, qty: u.qty, ask: u.ask, notes: [] };
  const out = (status, why, extra = {}) => ({ ...base, status, why, max: null, ...extra });
  if (u.locked) return out("skip", `The seller says “${u.locked}”. Leave it unless they clear it first.`);
  if (u.model.needs && !u.model.key) return out("ask", u.model.needs === "generation" ? "Ask which generation it is, or the processor number." : "Ask for the full model number.");
  const old = (u.chip.year && u.chip.maker === "intel" && u.chip.year < 2018) || (u.year && u.year < 2018 && !(u.chip.year >= 2018)) || (u.chip.maker === "amd" && u.chip.year && u.chip.year < 2019);
  if (old) return out("skip", "Too old for Windows 11, so it is hard to sell.");
  const same = sameModel(u, shop, s), close = closest(u, shop, s);
  if (!same && !close) return out("none", u.year || u.model.exactOnly ? "We have never listed one like it, so there is no price of ours to go by." : "Ask for the processor, so we can tell how old it is.");
  const extras = Math.round(perUnit) + (u.noCharger || allNoCharger ? Math.round(s.parts.charger * 100) : 0);
  const plan = (f) => (f ? f.list : []).map(({ x, price }) => { const p = partsFor(u, x, s); return p && { how: f.how, x, price, parts: p, max: ceiling(price, s, extras + p.cost) }; }).filter(Boolean);
  // A unit our own listings can only match after new parts may do better sold as it is, like a close model.
  let plans = plan(same);
  if (!plans.some((p) => !p.parts.cost)) {
    // It can't be worth more than our own, better equipped one.
    const top = same ? cut(Math.min(...same.list.map((l) => l.price)), s) : Infinity;
    plans = [...plans, ...plan(close && { how: "close", list: close.list.map((l) => ({ x: l.x, price: Math.min(l.price, top) })) })];
  }
  if (!plans.length) return out("ask", "It has less memory than ours, and the memory in this model can't simply be added to. No safe price.");
  // When the processor or a size isn't given, count on the cheapest match, not the best one.
  const vague = (!u.chip.tier && new Set(plans.map((p) => p.x.chip.tier)).size > 1) || u.ram === null || u.disk === null;
  const pick = plans.reduce((a, b) => ((vague ? b.max < a.max : b.max > a.max) ? b : a));
  const { x } = pick, notes = [];
  if (pick.parts.list.length) notes.push(`Counts fitting ${pick.parts.list.join(" and ")}: $${Math.round(pick.parts.cost / 100)}.`);
  const missing = [u.ram === null && "memory", u.disk === null && "drive", !u.chip.tier && u.model.cls !== "apple" && "processor"].filter(Boolean);
  if (missing.length) notes.push(`Ask about the ${missing.join(", ").replace(/, ([^,]*)$/, " and $1")}. This counts on it being like our listing.`);
  if (u.broken) notes.push(`The seller says “${u.broken}”. Take the repair off this number.`);
  if (pick.how === "same" && x.touch && !u.touch && !u.model.touch2in1) notes.push("Our listing has a touch screen. Check if this one does.");
  if (pick.how === "same" && x.item.specs.some((v) => /rtx|quadro|nvidia|\bt\d{3,4}\b/i.test(v))) notes.push("Check it has the same graphics.");
  const comesWith = /with (keyboard|mouse)/i.exec(x.item.specs.join(", "))?.[1];
  if (comesWith) notes.push(`Our listing comes with the ${comesWith.toLowerCase()}. Check if this one does.`);
  if (u.noCharger || allNoCharger) notes.push(`Counts a charger: $${s.parts.charger}.`);
  const like = { sku: x.item.sku, name: nameOf(x), specs: x.item.specs.join(", "), condition: x.item.condition, price: x.item.price, stock: x.item.stock, slug: x.item.slug };
  const how = { same: "Same model", newer: "Same model, but ours is newer or unused, so we count less", chip: "Same model with the other processor maker, so we count less", faster: "Same model, but ours has a faster processor, so we count less", close: same ? "Ours has more memory or a bigger drive, so this goes by the closest one we sell, counted lower" : "We don't list this model. Closest one we sell, counted lower" }[pick.how];
  const max = Math.floor(pick.max / 500) * 500; // round down to $5
  if (max < 2500) return out("skip", "After costs and your profit there is nothing left to pay for it.", { like, how });
  const firm = pick.how === "same" && !missing.length && !u.broken;
  return { ...base, status: "ok", why: "", how, close: pick.how === "close", firm, like, sell: pick.price, max, notes,
    costs: { profit: Math.round(pick.price * s.margin / 100), card: cardFee(pick.price, s), other: Math.round(s.other * 100), parts: pick.parts.cost, extras },
    verdict: u.ask === null ? null : u.ask <= max ? (firm ? "buy" : "check") : "high" };
}

/** The whole list: rows, totals and the lines we couldn't read. */
export function judgeList(text, items, s, opts = {}) {
  const { rows, more } = readRows(text), shop = readShop(items), all = noCharger(rows.filter((r) => !readModel(r.text)).map((r) => r.text).join(" ; "));
  const units = [], unread = [];
  for (const r of rows) { const u = readUnit(r); if (u) units.push(u); else unread.push(r.raw.slice(0, 160)); }
  const count = units.reduce((n, u) => n + u.qty, 0), perUnit = count ? Math.max(0, Number(opts.bringCost) || 0) * 100 / count : 0;
  const results = units.map((u) => judge(u, shop, s, perUnit, all));
  const ok = results.filter((r) => r.status === "ok"), sum = (f) => ok.reduce((n, r) => n + f(r) * r.qty, 0);
  return { results, unread, more, usd: /\busd\b|us\$|\bu\.s\. dollars/i.test(String(text)),
    totals: { units: count, priced: ok.reduce((n, r) => n + r.qty, 0), max: sum((r) => r.max), sell: sum((r) => r.sell), ask: results.length && results.every((r) => r.ask !== null) ? results.reduce((n, r) => n + r.ask * r.qty, 0) : null } };
}

// ---------- 5. Settings ----------

const between = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
/** Checks the owner's settings. Returns null when any number is missing or out of range. */
export function readSettings(raw) {
  const r = raw || {}, s = { margin: between(r.margin, 0, 80), closeCut: between(r.closeCut, 0, 60), other: between(r.other, 0, 500), cardPercent: between(r.cardPercent, 0, 10), cardFixed: between(r.cardFixed, 0, 5), tax: between(r.tax, 0, 20), parts: { charger: between(r.parts?.charger, 0, 500) } };
  for (const k of ["ssd", "ddr4", "ddr5"]) {
    s.parts[k] = {};
    for (const [size, v] of Object.entries(r.parts?.[k] || {})) { const n = between(v, 0, 5000); if (!/^\d{1,4}$/.test(size) || n === null) return null; s.parts[k][size] = n; }
    if (!Object.keys(s.parts[k]).length) return null;
  }
  return [s.margin, s.closeCut, s.other, s.cardPercent, s.cardFixed, s.tax, s.parts.charger].includes(null) || [r.margin, r.other].some((v) => v === "" || v === null || v === undefined) ? null : s;
}
