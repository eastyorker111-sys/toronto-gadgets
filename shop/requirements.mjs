// Checks a computer in the shop against a published list of requirements (a program's, or a school's).
// It uses only what the listing says plus the chip and graphics card makers' own numbers below. A fact
// that isn't in the listing is "ask", never a guess. Used by /software; safe to import anywhere.
import { readSpecs, isComputer, sizeLabel } from "./specs.mjs";

// [chip, cores, threads, base GHz, top GHz]. From Intel's specification pages and its 12th gen mobile
// brief; the i7-13700HX and Ultra 7 255H base speeds are from Lenovo's PSREF sheets (checked 2027-01-01).
// A base speed Intel doesn't publish, or that depends on the laptop's power setting, stays null.
const CHIPS = [
  [/i7-11800H/i, 8, 16, 2.3, 4.6], [/i7-12800H\b/i, 14, 20, 2.4, 4.8], [/i9-12900H\b/i, 14, 20, 2.5, 5],
  [/i7-13700HX/i, 16, 24, 2.1, 5], [/Ultra 7 255H\b/i, 16, 16, 2, 5.1], [/i7-10850H/i, 6, 12, 2.7, 5.1],
  [/i7-1165G7/i, 4, 8, null, 4.7], [/i7-1360P/i, 12, 16, null, 5], [/i5-1135G7/i, 4, 8, null, 4.2],
  [/i5-1145G7/i, 4, 8, null, 4.4], [/i5-1235U/i, 10, 12, 1.3, 4.4], [/i5-1245U/i, 10, 12, 1.6, 4.4],
  [/i5-1345U/i, 10, 12, null, 4.7], [/i7-1255U/i, 10, 12, 1.7, 4.7], [/i7-1265U/i, 10, 12, 1.8, 4.8],
  [/Ultra 5 125U/i, 12, 14, null, 4.3], [/Ultra 5 135U/i, 12, 14, null, 4.4],
  [/i5-1035G7/i, 4, 8, null, 3.7], [/i5-8265U/i, 4, 8, null, 3.9],
];
// [card, graphics memory in GB, more than one size was made]. From NVIDIA's laptop line cards.
const CARDS = [
  [/T1200/i, 4], [/T600\b/i, 4], [/RTX PRO 500\b/i, 6], [/RTX 2000 Ada/i, 8],
  [/RTX A1000/i, 4, true], [/RTX A2000/i, 4, true],
];

/** Everything a requirement can look at. Unknown facts are null. */
export function facts(item) {
  const s = readSpecs(item);
  const chip = CHIPS.find(([re]) => re.test(s.cpu));
  const ultra = /ultra/i.test(s.cpu);
  const own = /(\d+) ?GB/i.exec(s.gpu);
  const card = CARDS.find(([re]) => re.test(s.gpu));
  return {
    ...s, ultra,
    cores: chip?.[1] ?? null, threads: chip?.[2] ?? null, base: chip?.[3] ?? null, turbo: chip?.[4] ?? null,
    vram: own ? Number(own[1]) : card?.[1] ?? null,
    vramOrMore: !own && !!card?.[2],
    // "listed": the listing names a card. "maybe": a workstation, or a listing that only says NVIDIA.
    // "none": nothing in the listing points to a separate card.
    card: s.gpu ? "listed" : s.proGraphics || (item.category === "Workstations" && !/intel/i.test(s.graphics)) ? "maybe" : "none",
  };
}

const YES = "yes", NO = "no", ASK = "ask", NEAR = "near";
const ghz = (n) => `${n.toFixed(1)} GHz`;
const TESTS = {
  ram: (f, n) => f.ram === null ? [ASK, "Memory: ask us"] : [f.ram >= n ? YES : NO, `${f.ram} GB memory`],
  storage: (f, n) => f.storage === null ? [ASK, "Storage: ask us"] : [f.storage >= n ? YES : NO, `${sizeLabel(f.storage)} storage`],
  vram: (f, n) => {
    if (f.card === "none") return [NO, "No separate graphics card listed"];
    if (f.vram === null) return [ASK, f.card === "listed" ? `${f.gpu}: ask us the memory size` : "Graphics card: ask us"];
    const text = `${f.gpu.replace(/\s*\d+ ?GB$/i, "")}, ${f.vram} GB${f.vramOrMore ? " or more" : ""}`;
    return [f.vram >= n ? YES : f.vramOrMore ? ASK : NO, text];
  },
  card: (f) => f.card === "listed" ? [YES, `${f.gpu} graphics`] : f.card === "maybe" ? [ASK, "Graphics card: ask us"] : [NO, "No separate graphics card listed"],
  // Graphics inside the chip are fine from this Intel generation on (every Core Ultra is newer).
  graphics: (f, gen) => f.card === "listed" ? [YES, `${f.gpu} graphics`]
    : f.ultra || (f.gen !== null && f.gen >= gen) ? [YES, "Graphics in the chip"] : [ASK, "Graphics: ask us"],
  gen: (f, n) => f.ultra || (f.gen !== null && f.gen >= n) ? [YES, f.cpuLabel] : f.gen === null ? [ASK, `${f.cpu || "Processor"}: ask us which one`] : [NO, f.cpuLabel],
  cores: (f, n) => f.cores === null ? [ASK, "Processor cores: ask us"] : [f.cores >= n ? YES : NO, `${f.cores} cores`],
  threads: (f, n) => f.threads === null ? [ASK, "Processor threads: ask us"] : [f.threads >= n ? YES : NO, `${f.threads} threads`],
  // A laptop chip starts low and speeds up, so missing only this is "near", and the page says why.
  base: (f, n) => f.base === null ? [ASK, "Processor base speed: ask us"] : [f.base >= n ? YES : NEAR, `${ghz(f.base)} base, up to ${ghz(f.turbo)}`],
  tier7: (f) => !f.cpu ? [ASK, "Processor: ask us"] : [/i[79]\b|ultra [79]/i.test(f.cpu) ? YES : NO, f.cpu],
  // Laptops on the maker's own certified list: [name, card]. Not on it is "near", not a failure.
  certified: (f, list, item) => list.some(([name, gpu]) => name.test(item.name) && gpu.test(f.gpu)) ? [YES, "On the certified list"] : [NEAR, "Not on the certified list"],
};

/** Checks one list of needs, like { ram: 16, vram: 4 }. Returns [{ key, state, text }]. */
export function check(item, needs) {
  const f = facts(item);
  return Object.entries(needs).map(([key, want]) => {
    const [state, text] = TESTS[key](f, want, item);
    return { key, state, text };
  });
}

/** "recommended", "minimum", "near" (only the base speed or certificate is short), "ask" or "below". */
export function level(item, { min, rec }) {
  const low = check(item, min), high = check(item, rec);
  const all = (list, ...ok) => list.every((c) => ok.includes(c.state));
  const name = all(low, YES) ? (all(high, YES) ? "recommended" : "minimum") : all(low, YES, NEAR) ? "near" : all(low, YES, NEAR, ASK) ? "ask" : "below";
  return { level: name, checks: name === "recommended" ? high : low, next: name === "minimum" ? high.filter((c) => c.state !== YES) : [] };
}

/** Windows computers in stock, grouped by level, cheapest first. */
export function sortStock(items, needs) {
  const groups = { recommended: [], minimum: [], near: [], ask: [] };
  for (const item of items) {
    if (!isComputer(item) || !(item.stock > 0) || /^apple/i.test(item.name)) continue;
    const r = level(item, needs);
    groups[r.level]?.push({ item, ...r });
  }
  for (const g of Object.values(groups)) g.sort((a, b) => a.item.price - b.item.price);
  return groups;
}
