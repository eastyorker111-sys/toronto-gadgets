// Reads a computer's short spec list ("i5-1145G7", "16 GB RAM", "256 GB SSD", "14″ touch") into fields
// the laptop finder, the compare page and the product page can use. It only reports what the listing
// says: anything missing stays null, and the pages then say "Ask us" instead of guessing.

const COMPUTERS = ["Business laptops", "Workstations", "2-in-1 & tablets", "Desktops"];
export const isComputer = (item) => COMPUTERS.includes(item.category);
export const isLaptop = (item) => isComputer(item) && item.category !== "Desktops";

const CPU = /core|\bi[3579]\b|\bi[3579]-|ryzen|\bM\d\b|xeon/i;
const GPU = /quadro|nvidia|geforce|radeon|\brtx\b|\bT\d{3,4}\b|\bRTX? ?A\d{4}\b/i;
const ORDINAL = { 1: "st", 2: "nd", 3: "rd" };
const nth = (n) => `${n}${n > 10 && n < 14 ? "th" : ORDINAL[n % 10] || "th"}`;

/** Intel Core generation: "i5-1145G7" is 11, "i7-8850H" is 8, "Core i7 10th gen" is 10. */
function intelGen(text) {
  const said = /(\d{1,2})(?:st|nd|rd|th) gen/i.exec(text);
  if (said) return Number(said[1]);
  const model = /\bi[3579]-(\d{4,5})/i.exec(text)?.[1];
  if (!model) return null;
  return model.length === 5 || model.startsWith("1") ? Number(model.slice(0, 2)) : Number(model[0]);
}

// How chips rank against each other, by launch year and class. Used only to order computers and to
// mark the stronger one; the number itself is never shown.
const YEAR = { 8: 2018, 9: 2019, 10: 2020, 11: 2021, 12: 2022, 13: 2023, 14: 2024 };
const LIGHT = { 2018: 6, 2019: 6, 2020: 7, 2021: 10, 2022: 13, 2023: 14.5, 2024: 17, 2025: 19, 2026: 21 };
const POWER = { 2018: 10, 2019: 11, 2020: 12, 2021: 20, 2022: 26, 2023: 30, 2024: 30, 2025: 31, 2026: 33 };
function processor(text) {
  const ultra = /Ultra \d (\d)\d\d(H?)/i.exec(text);
  if (ultra) {
    const year = 2023 + Number(ultra[1]);
    return { gen: null, speed: (ultra[2] ? POWER : LIGHT)[year] ?? null };
  }
  if (/\bM1 Pro\b/i.test(text)) return { gen: null, speed: 20 };
  if (/ryzen \d.* 8\d{3}U/i.test(text)) return { gen: null, speed: LIGHT[2024] };
  const gen = intelGen(text);
  const model = /\bi[3579]-(\d{4,5})(HX|HK|H|P|X|U|G\d)?/i.exec(text);
  if (!model || !gen) return { gen, speed: null };
  const kind = (model[2] || "").toUpperCase();
  const table = /^(H|HX|HK|X)$/.test(kind) ? POWER : LIGHT;
  return { gen, speed: (table[YEAR[gen]] ?? null) && table[YEAR[gen]] + (kind === "HX" ? 4 : kind === "P" ? 3 : 0) + (/^i9/i.test(model[0]) ? 2 : 0) };
}

const gb = (n, unit) => Number(n) * (/t/i.test(unit) ? 1024 : 1);
export const sizeLabel = (n) => (n >= 1024 ? `${n / 1024} TB` : `${n} GB`);

export function readSpecs(item) {
  const specs = item.specs || [];
  const all = `${item.name} | ${specs.join(" | ")} | ${item.blurb || ""}`;
  const cpuText = specs.find((s) => CPU.test(s) && !GPU.test(s)) || "";
  const ram = /(\d+) ?GB RAM/i.exec(specs.join(" | "));
  const disk = /(\d+) ?(GB|TB) SSD/i.exec(specs.join(" | "));
  const gpu = specs.find((s) => GPU.test(s)) || "";
  const builtIn = /\bM\d\b/.test(cpuText) ? "Built into the chip" : specs.find((s) => /^intel (iris|uhd|graphics)/i.test(s)) || "";
  const inches = /(\d{2}(?:\.\d)?)″/.exec(specs.join(" | ")) || /(\d{2}(?:\.\d)?)″/.exec(item.name) || /(\d{2}(?:\.\d)?)-inch/.exec(item.blurb || "");
  const { gen, speed } = processor(cpuText);
  return {
    cpu: cpuText,
    cpuLabel: cpuText && gen && !/gen/i.test(cpuText) ? `${cpuText} (${nth(gen)} gen)` : cpuText,
    gen,
    speed,
    ram: ram ? Number(ram[1]) : null,
    storage: disk ? gb(disk[1], disk[2]) : null,
    gpu,
    graphics: gpu || (/NVIDIA/i.test(item.blurb || "") ? "NVIDIA" : builtIn),
    // Some listings only name the maker in the description ("with NVIDIA Quadro graphics").
    proGraphics: !!gpu || /NVIDIA/i.test(item.blurb || ""),
    screen: inches ? Number(inches[1]) : null, // towers list no size; all-in-ones do
    sharp: /WQXGA|QHD|\b[45]K\b|2256/i.exec(specs.join(" | "))?.[0] || "",
    // 2-in-1s are all touch. Otherwise only say yes when the listing does.
    touch: isLaptop(item) && (/touch/i.test(all) || item.category === "2-in-1 & tablets") ? true : null,
  };
}

const clamp = (n) => Math.max(10, Math.min(100, Math.round(n)));
/** Chip speed for scoring; a careful middle guess when the exact chip isn't listed. */
const speedOf = (item, s) => s.speed ?? (/ultra/i.test(s.cpu) ? 17 : item.category === "Workstations" ? 11 : 8);

/** How well a computer suits each job, 10 to 100. A guide from its specs, not a lab test. */
export function fitScores(item) {
  const s = readSpecs(item);
  const speed = speedOf(item, s), ram = s.ram ?? 8;
  const mem = Math.min(1, ram / 32);
  const carry = s.screen === null || item.category === "Desktops" ? null : s.screen <= 13.5 ? 98 : s.screen <= 14.5 ? 86 : s.screen <= 15.6 ? 58 : 40;
  const heavy = item.category === "Workstations" ? 12 : 0;
  return {
    school: clamp(58 + speed * 2 + (ram >= 16 ? 18 : 0)),
    office: clamp(42 + speed * 2 + mem * 36),
    creative: clamp(8 + speed * 2 + mem * 26 + (s.proGraphics ? 18 : 0) + (/M1 Pro/.test(s.cpu) ? 28 : 0)),
    design: clamp(speed * 1.6 + mem * 24 + (s.proGraphics ? 30 : 0) + (item.category === "Workstations" || item.category === "Desktops" ? 8 : 0)),
    carry: carry === null ? null : clamp(carry - heavy),
  };
}
export const fitWord = (n) => (n >= 95 ? "More than enough" : n >= 80 ? "Great fit" : n >= 60 ? "Good fit" : n >= 40 ? "Light use" : "Not its thing");

const FIT_LABELS = [["school", "School and home"], ["office", "Office and many tabs"], ["creative", "Photo and video"], ["design", "Design, CAD and 3D"], ["carry", "Carrying all day"]];
/** Rows for the "What it's good for" bars, best first. */
export function fitRows(item) {
  const f = fitScores(item);
  return FIT_LABELS.filter(([k]) => f[k] !== null).map(([key, label]) => ({ key, label, score: f[key], word: fitWord(f[key]) })).sort((a, b) => b.score - a.score);
}
/** One short phrase for the compare table. */
export function goodFor(item) {
  const f = fitScores(item);
  if (f.design >= 70) return "Design, CAD and 3D";
  if (f.creative >= 80) return "Photo and video";
  if (f.carry >= 95) return "Travel and commuting";
  if (f.office >= 95) return "Heavy multitasking";
  if (f.office >= 78) return "Office and video calls";
  return "School and home";
}

/** The three finder questions. Keys are used in the page address, so a result can be shared. */
export const QUESTIONS = {
  for: { title: "What’s it for?", options: [["school", "School & home"], ["office", "Office"], ["design", "Design & CAD"], ["travel", "Travel"]] },
  spend: { title: "What do you want to spend?", options: [["low", "Under $700"], ["mid", "$700 to $1,200"], ["high", "Over $1,200"]] },
  want: { title: "What matters most?", options: [["light", "Light to carry"], ["big", "Big screen"], ["touch", "Touch"], ["speed", "Speed"]] },
};
const inBudget = { low: (c) => c < 70000, mid: (c) => c >= 70000 && c <= 120000, high: (c) => c > 120000 };
const has = {
  light: (i, s) => s.screen !== null && s.screen <= 14.2 && i.category !== "Workstations",
  big: (i, s) => s.screen !== null && s.screen >= 15,
  touch: (i, s) => s.touch === true,
  speed: () => true,
};
const purpose = (use, f) => (use === "design" ? f.design : use === "office" ? f.office : use === "travel" ? (f.carry ?? 0) * 0.7 + f.office * 0.3 : f.school * 0.6 + f.office * 0.4);

/** Up to three picks: the best fit, then the most power, then the lowest price. `exact` is false when
 * nothing in the budget has what matters most, so the page can say so. */
export function findLaptops(items, answers) {
  const stock = items.filter((i) => isLaptop(i) && i.stock > 0 && inBudget[answers.spend](i.price))
    .map((item) => { const s = readSpecs(item), f = fitScores(item); return { item, s, f, speed: speedOf(item, s) }; });
  const matching = stock.filter((x) => has[answers.want](x.item, x.s));
  const exact = matching.length > 0;
  const pool = exact ? matching : stock;
  const score = (x) => purpose(answers.for, x.f) * 1.2 + (answers.want === "speed" ? x.speed * 2 : 0) + (x.s.storage >= 512 ? 4 : 0) - x.item.price / 10000;
  const byScore = [...pool].sort((a, b) => score(b) - score(a) || a.item.price - b.item.price);
  const chosen = [];
  // One of each model, so three picks are three real choices.
  const fresh = (list) => list.find((x) => !chosen.some((c) => c.item.name === x.item.name));
  const take = (x, label) => x && chosen.push({ ...x, label });
  const power = (x) => x.speed + Math.min(32, x.s.ram ?? 8) / 4;
  take(byScore[0], "Best fit");
  const strong = fresh([...pool].sort((a, b) => power(b) - power(a) || a.item.price - b.item.price));
  take(strong, strong && power(strong) > power(chosen[0]) ? "Most power" : "Also strong");
  const cheap = fresh([...pool].sort((a, b) => a.item.price - b.item.price || score(b) - score(a)));
  take(cheap, cheap && chosen.every((c) => c.item.price > cheap.item.price) ? "Lowest price" : "Good value");
  const said = new Set();
  return {
    exact,
    // Nothing in this budget is built for heavy 3D work, so the page says so.
    lightDesign: answers.for === "design" && chosen.length > 0 && chosen.every((c) => c.f.design < 60),
    picks: chosen.map((c) => ({ label: c.label, item: c.item, why: why(c, answers, said) })),
  };
}

/** A plain reason built only from facts in the listing. Skips what an earlier pick already said. */
function why({ item, s }, answers, said) {
  const facts = [
    [s.gpu || (s.proGraphics && item.category === "Workstations"), "graphics", "Dedicated graphics for design work."],
    [s.ram >= 64, "ram64", `A huge ${s.ram} GB of memory for big projects.`],
    [s.ram === 32, "ram32", "32 GB of memory, so it stays quick with lots open."],
    [s.screen && s.screen <= 13.5, "small", "Small and easy to carry."],
    [s.screen >= 16, "big", "A big screen for side-by-side windows."],
    [s.storage >= 1024, "disk", `${sizeLabel(s.storage ?? 0)} of room for files.`],
    [s.touch && answers.want !== "touch", "touch", "A touch screen you can tap and scroll."],
    [s.gen >= 12 || /ultra|ryzen|\bM1/i.test(s.cpu), "chip", s.gen ? `A quick ${nth(s.gen)} gen processor.` : "A quick, modern processor."],
    [s.storage === 512, "disk512", "512 GB of room for files."],
    [s.ram === 16, "ram16", "Enough memory for everyday work."],
  ].filter(([ok]) => ok);
  const lead = { design: "graphics", travel: "small" }[answers.for];
  const first = facts.find(([, k]) => k === lead && !said.has(k)) || facts.find(([, k]) => !said.has(k)) || facts[0];
  if (!first) return item.blurb || "";
  said.add(first[1]);
  return first[2];
}

/** Index of the clear winner in a row of numbers, or -1 when it's a tie or any value is unknown. */
export function clearBest(values, margin = 0) {
  if (values.length < 2 || values.some((v) => v === null || v === undefined)) return -1;
  const top = Math.max(...values);
  const others = values.filter((_, i) => i !== values.indexOf(top));
  return others.every((v) => top > v * (1 + margin)) ? values.indexOf(top) : -1;
}
