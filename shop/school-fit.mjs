// Checks a computer against a published list of minimum specs. Used by the school laptop finder
// (/school-laptops) and written so any other list of needs (a software maker's, an office's) can use
// it too: pass the same kind of `need` object to checkFit() or rankFits().
//
// Rule: never guess. Every check answers true, false or null, and null ("ask us") is never shown as a
// pass. Extra facts below are ones the maker fixes for a whole model, not for one unit.
//
// need = {
//   intel: { tier: 5, gen: 10 }   Core i5 / Ultra 5 or higher, 10th gen or newer (gen optional);
//                                 { tier: 7, current: true } = "current generation", which we never confirm for them
//   cores: 6                      physical cores
//   ram: 16, storage: 512         GB
//   gpu: { vram: 4, pro: true }   dedicated graphics; vram in GB; pro = workstation card only
//   screen: 13                    inches, at least
//   ports: ["usb-a", "usb-c"]     full-size USB-A, USB-C
//   windows: "11"                 must run this Windows; macOS isn't enough
//   mac: true                     macOS is also accepted
// }
import { isLaptop, readSpecs, sizeLabel } from "./specs.mjs";

// Intel generation by model, for listings that only say "Core i7". One generation per model.
const MODEL_GEN = [
  [/EliteBook 830 G10|Elite x360 830 G10/i, 13], [/EliteBook 8[3-6]0 G9|ZBook Power G9/i, 12],
  [/EliteBook 8[3-5]0 G8/i, 11], [/ZBook Power G7/i, 10], [/Surface Laptop 4\b/i, 11],
  [/Surface Pro 8\b/i, 11], [/Surface Pro 6\b/i, 8], [/Surface Pro \(5th/i, 7],
  [/ThinkPad T14 Gen 2\b/i, 11], [/ThinkPad P1 Gen 3\b/i, 10], [/ThinkPad P1 Gen 2\b/i, 9], [/ThinkPad P53\b/i, 9],
];
// Physical cores by exact chip (Intel's spec pages). A chip that isn't here stays unknown.
const CORES = {
  "i5-8265U": 4, "i5-10210U": 4, "i5-1035G7": 4, "i5-1135G7": 4, "i5-1145G7": 4, "i7-1165G7": 4, "i7-1185G7": 4,
  "i5-1235U": 10, "i5-1245U": 10, "i7-1255U": 10, "i7-1265U": 10, "i5-1345U": 10, "i7-1360P": 12,
  "i7-8850H": 6, "i7-9750H": 6, "i7-10850H": 6, "i7-11800H": 8, "i7-11850H": 8,
  "i7-12700H": 14, "i7-12800H": 14, "i9-12900H": 14, "i7-12850HX": 16, "i7-13700HX": 16,
};
// Graphics memory in GB. Where a card was sold in two sizes, the smaller one.
const VRAM = [
  [/RTX 2000 Ada/i, 8], [/RTX PRO 500/i, 6], [/RTX A2000|RTX A1000|T1200|T1000|T600|P2000|P620/i, 4],
];
// Ports the maker left off the whole model.
const NO_USB_A = /Surface Pro [89]\b|Precision 55[567]0/i;
const NO_USB_C = /Surface Pro 6\b|Surface Pro \(5th/i;
// Screen size by model, for listings that leave it out.
const SCREEN = [[/ThinkPad T14s? /i, 14], [/Surface Pro 9\b/i, 13], [/ZBook (Power|15)/i, 15.6]];
const nth = (n) => `${n}${{ 1: "st", 2: "nd", 3: "rd" }[n > 10 && n < 14 ? 0 : n % 10] || "th"}`;

/** What we know about one computer, in the terms school and software pages use. null = not known. */
export function facts(item) {
  const s = readSpecs(item);
  const cpu = s.cpu;
  const mac = /\bMac(Book)?\b|iMac/i.test(item.name);
  const ultra = /Ultra (\d)/i.exec(cpu), core = /\bi([3579])\b/i.exec(cpu);
  const chip = /\bi[3579]-\w+/i.exec(cpu)?.[0];
  const gen = s.gen ?? MODEL_GEN.find(([m]) => m.test(item.name))?.[1] ?? null;
  const graphics = s.gpu || s.graphics;
  const named = /(\d+) ?GB/i.exec(s.gpu);
  // A workstation with no card in its listing may still have one, so that stays unknown.
  const builtIn = mac || /^(intel|built)/i.test(graphics) || (!graphics && item.category !== "Workstations");
  return {
    mac, chip: /\bM\d\b/.test(cpu) ? "apple" : ultra || core ? "intel" : /ryzen/i.test(cpu) ? "amd" : null,
    cpuText: cpu, tier: ultra ? Number(ultra[1]) : core ? Number(core[1]) : Number(/ryzen (\d)/i.exec(cpu)?.[1]) || null,
    amd: Number(/ryzen \d.*?(\d)\d{3}/i.exec(cpu)?.[1]) || null,
    ultra: !!ultra, gen, cores: CORES[chip] ?? null, ram: s.ram, storage: s.storage,
    dedicated: s.proGraphics ? true : builtIn ? false : null, gpu: s.gpu,
    vram: named ? Number(named[1]) : VRAM.find(([m]) => m.test(s.gpu))?.[1] ?? null,
    proCard: s.gpu ? /quadro|\bT\d{3,4}\b|RTX A\d{4}|\bAda\b|RTX PRO/i.test(s.gpu) : null,
    screen: s.screen ?? SCREEN.find(([m]) => m.test(item.name))?.[1] ?? null, usbA: !NO_USB_A.test(item.name) && !mac, usbC: !NO_USB_C.test(item.name),
  };
}

const least = (has, min) => (has === null ? null : has >= min);
/** AND for true / false / null: one no is a no, then one unknown is an unknown. */
const all = (...v) => (v.includes(false) ? false : v.includes(null) ? null : true);

/** Check one computer against `need`. Returns { verdict: "meets" | "ask" | "no", checks }. */
export function checkFit(item, need) {
  const f = facts(item), checks = [];
  const add = (key, label, want, has, ok) => checks.push({ key, label, want, has, ok });
  if (need.windows && !need.mac) add("system", "Windows", `Windows ${need.windows}`, f.mac ? "macOS" : "Windows", !f.mac);
  if (need.intel) {
    const { tier, gen, current } = need.intel;
    // AMD: Ryzen 4000 sits beside Intel 10th gen, 5000 beside 11th and so on, as the schools list them.
    const amdGen = f.amd ? f.amd + 6 : null;
    const ok = f.chip === "apple" ? (need.mac ? true : null)
      : f.mac ? null // an Intel Mac: some schools only take M-series ones
      : f.chip === null ? null
      : all(least(f.tier, tier), gen ? (f.ultra ? true : least(f.chip === "amd" ? amdGen : f.gen, gen)) : true, current ? null : true);
    const has = f.cpuText ? (f.gen && !/gen/i.test(f.cpuText) ? `${f.cpuText} (${nth(f.gen)} gen)` : f.cpuText) : "Ask us";
    add("cpu", "Processor", `${current ? "Current " : gen ? `${nth(gen)} gen ` : ""}Core i${tier} or better`, has, ok);
  }
  if (need.cores) add("cores", "Processor cores", `${need.cores} or more`, f.cores ? `${f.cores}` : "Ask us", least(f.cores, need.cores));
  if (need.ram) add("ram", "Memory", `${need.ram} GB`, f.ram ? `${f.ram} GB` : "Ask us", least(f.ram, need.ram));
  if (need.storage) {
    const min = need.storage >= 1000 ? need.storage * 0.95 : need.storage; // "1 TB" is sold as 1000 or 1024 GB
    add("storage", "Storage", sizeLabel(need.storage), f.storage ? sizeLabel(f.storage) : "Ask us", least(f.storage, min));
  }
  if (need.gpu) {
    const { vram, pro } = need.gpu;
    const ok = all(f.dedicated, vram ? (f.dedicated ? least(f.vram, vram) : f.dedicated) : true, pro ? (f.dedicated ? f.proCard : f.dedicated) : true);
    const has = f.dedicated === false ? "Built-in graphics" : f.gpu ? `${f.gpu}${f.vram && !/GB/.test(f.gpu) ? ` (${f.vram} GB)` : ""}` : f.dedicated ? "NVIDIA, size to confirm" : "Ask us";
    add("gpu", "Graphics", `${pro ? "Workstation card" : "Separate card"}${vram ? `, ${vram} GB` : ""}`, has, ok);
  }
  if (need.screen) add("screen", "Screen", `${need.screen}″ or larger`, f.screen ? `${f.screen}″` : "Ask us", least(f.screen, need.screen));
  if (need.ports) {
    const gap = [need.ports.includes("usb-a") && !f.usbA && "USB-A", need.ports.includes("usb-c") && !f.usbC && "USB-C"].filter(Boolean);
    // A missing port is fixed with a small adapter, so it's a question, not a no.
    if (gap.length) add("ports", "Ports", need.ports.map((p) => p.toUpperCase()).join(" and "), `No ${gap.join(" or ")}, so you’d add an adapter`, null);
  }
  const verdict = checks.some((c) => c.ok === false) ? "no" : checks.some((c) => c.ok === null) ? "ask" : "meets";
  return { verdict, checks };
}

/** Laptops in stock against `need`: what meets it, what may (something to confirm), and what misses
 * only on storage, which can often be changed. Each list goes from the lowest price up. */
export function rankFits(items, need, pool = isLaptop) {
  const rows = items.filter((i) => pool(i) && i.stock > 0).map((item) => ({ item, ...checkFit(item, need) })).sort((a, b) => a.item.price - b.item.price);
  const misses = (r) => r.checks.filter((c) => c.ok === false).map((c) => c.key);
  return {
    meets: rows.filter((r) => r.verdict === "meets"),
    ask: rows.filter((r) => r.verdict === "ask"),
    drive: rows.filter((r) => r.verdict === "no" && misses(r).join() === "storage" && r.checks.every((c) => c.ok !== null)),
  };
}
