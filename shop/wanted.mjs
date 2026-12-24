// "Find it for me" requests: the picks on the form, how a request reads in words, and whether an item on
// the shelf fits it. Shared by the form (app/request) and the Worker (worker/wanted.ts).
// A spec the listing doesn't give never counts as a match, and a person checks every match before the customer hears about it.
import { isLaptop, readSpecs, sizeLabel } from "./specs.mjs";

export const PICKS = {
  kind: [["laptop", "Laptop"], ["desktop", "Desktop"], ["tablet", "2-in-1 or tablet"], ["phone", "Phone"], ["other", "Something else"]],
  use: [["personal", "Personal"], ["business", "Business"]],
  cpu: [["i5", "Intel i5"], ["i7", "Intel i7"], ["i9", "Intel i9"], ["ultra", "Intel Core Ultra"], ["ryzen", "AMD Ryzen"], ["apple", "Apple M chip"]],
  ram: [["8", "8 GB+"], ["16", "16 GB+"], ["32", "32 GB+"], ["64", "64 GB+"]],
  ssd: [["256", "256 GB+"], ["512", "512 GB+"], ["1024", "1 TB+"], ["2048", "2 TB+"]],
  year: [["2024", "2024+"], ["2022", "2022+ (gen 12+)"], ["2020", "2020+ (gen 10+)"]],
};
/** The spec picks each kind of device asks for. */
export const SPECS_FOR = { laptop: ["cpu", "ram", "ssd", "year"], desktop: ["cpu", "ram", "ssd", "year"], tablet: ["cpu", "ram", "ssd", "year"], phone: ["ssd"], other: [] };
const label = (k, v) => PICKS[k].find(([x]) => x === v)?.[1] || "";
const FITS_KIND = {
  laptop: isLaptop,
  desktop: (i) => i.category === "Desktops",
  tablet: (i) => i.category === "2-in-1 & tablets",
  phone: (i) => i.category === "Phones",
  other: () => true,
};

/** Link to the form, filled in for a product we know. */
export const requestHref = (item) => {
  const kind = ["tablet", "laptop", "desktop", "phone"].find((k) => FITS_KIND[k](item)) || "other";
  return `/request?kind=${kind}&model=${encodeURIComponent(item.name)}`;
};
/** Best guess at the kind of device from a search; the shopper can tap another. */
export const guessKind = (text) =>
  /iphone|galaxy s|galaxy a|galaxy z|pixel \d|phone\b(?<!headphone)/i.test(text) ? "phone"
  : /headphone|headset|buds|speaker|watch|charger|cable|router|keyboard|mouse|monitor|printer|console|camera/i.test(text) ? "other"
  : /ipad|surface pro|2-in-1|tablet/i.test(text) ? "tablet"
  : /desktop|tower|imac|mac mini/i.test(text) ? "desktop" : "laptop";

/** Keeps only values the form can send. `raw` is whatever arrived. */
export function readPicks(raw) {
  const out = {};
  for (const k of ["kind", "use"]) out[k] = label(k, String(raw?.[k])) ? String(raw[k]) : PICKS[k][0][0];
  for (const k of ["cpu", "ram", "ssd", "year"]) out[k] = SPECS_FOR[out.kind].includes(k) && label(k, String(raw?.[k])) ? String(raw[k]) : "";
  out.model = typeof raw?.model === "string" ? raw.model.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 150) : "";
  const number = (v, max) => { const n = Math.round(Number(v) || 0); return n > 0 && n <= max ? n : 0; };
  out.qty = out.use === "business" ? number(raw?.qty, 9999) : 0;
  out.max = number(raw?.max, 20000);
  return out;
}
/** A phone or "something else" says nothing without a name. */
export const needsModel = (kind) => kind === "phone" || kind === "other";

/** The picks as [label, value] rows, only the ones that were filled in. */
export const pickRows = (p) => [
  ["Device", label("kind", p.kind)], ["Model", p.model], ["Processor", label("cpu", p.cpu)], ["RAM", label("ram", p.ram)],
  [p.kind === "phone" ? "Storage" : "SSD", label("ssd", p.ssd)], ["Year / gen", label("year", p.year)],
  ["For", label("use", p.use)], ["How many", p.qty ? String(p.qty) : ""], ["Budget", p.max ? `Up to $${p.max.toLocaleString("en-CA")}${p.qty > 1 ? " each" : ""}` : ""],
].filter(([, v]) => v);
/** One line, e.g. "Laptop, Intel i7, 16 GB RAM, 512 GB SSD, 2022 or newer". */
export const pickLine = (p) => [
  p.model || label("kind", p.kind), label("cpu", p.cpu), p.ram && `${p.ram} GB RAM`,
  p.ssd && `${sizeLabel(Number(p.ssd))} ${p.kind === "phone" ? "storage" : "SSD"}`, p.year && `${p.year} or newer`,
].filter(Boolean).join(", ");

/** "Email us instead" link: a ready-made email with the picks so far filled in and the rest left blank. */
export function requestMailto(p) {
  const got = Object.fromEntries(pickRows(p));
  const asks = ["Device", "Model", ...SPECS_FOR[p.kind].map((k) => ({ cpu: "Processor", ram: "RAM", ssd: p.kind === "phone" ? "Storage" : "SSD", year: "Year / gen" })[k]), "For", ...(p.use === "business" ? ["How many"] : []), "Budget"];
  const body = ["Hi Toronto Gadgets, please find me this device:", "", ...asks.map((k) => `${k}: ${got[k] || ""}`), "", "Thank you!"].join("\r\n");
  return `mailto:info@torontogadgets.com?subject=${encodeURIComponent(`Device I want${p.model ? `: ${p.model}` : ""}`)}&body=${encodeURIComponent(body)}`;
}

const FILLER = new Set("a an the i im me my we need want looking for find some any or and with in of to used new tested laptop laptops computer notebook desktop phone cell tablet something please good condition unlocked ram ssd".split(" "));
/** "ThinkPad T14 Gen 2, 16 GB" -> ["thinkpad","t14","gen2","16gb"]. Sizes and generations stay in one piece. */
export const words = (text) => String(text || "").toLowerCase()
  .replace(/(\d+)\s*(gb|tb)\b/g, " $1$2 ")
  .replace(/\bgen(?:eration)?\.?\s*(\d+)/g, " gen$1 ")
  .replace(/\b(\d+)(?:st|nd|rd|th)\s+gen(?:eration)?\b/g, " gen$1 ")
  .split(/[^a-z0-9]+/).filter(Boolean);

const CPU = { i5: /\bi5\b/i, i7: /\bi7\b/i, i9: /\bi9\b/i, ultra: /ultra/i, ryzen: /ryzen/i, apple: /\bM\d\b/ };
const GEN_YEAR = { 8: 2018, 9: 2019, 10: 2020, 11: 2021, 12: 2022, 13: 2023, 14: 2024 };
const APPLE_YEAR = { 1: 2020, 2: 2022, 3: 2023, 4: 2024, 5: 2025 };
/** Year the processor came out, or null when the listing doesn't say enough. */
function chipYear(s) {
  const ultra = /Ultra \d (\d)\d\d/i.exec(s.cpu), apple = /\bM(\d)\b/.exec(s.cpu);
  if (ultra) return 2023 + Number(ultra[1]);
  if (/ultra/i.test(s.cpu)) return 2024; // the first Core Ultra laptops
  if (apple) return APPLE_YEAR[apple[1]] ?? null;
  if (/ryzen \d.* 8\d{3}U/i.test(s.cpu)) return 2024;
  return GEN_YEAR[s.gen] ?? null;
}

/** In-stock items that fit the request, cheapest first. A vague request ("a laptop") matches nothing. */
export function matchWanted(p, items) {
  const need = [...new Set(words(p.model).filter((w) => !FILLER.has(w)))];
  const specs = ["cpu", "ram", "ssd", "year"].filter((k) => p[k]).length;
  if (need.length + specs < 2) return [];
  return items.filter((i) => {
    if (!(i.stock > 0) || (p.max && i.price > p.max * 100) || !FITS_KIND[p.kind](i)) return false;
    const has = new Set(words(`${i.name} ${i.specs.join(" ")}`));
    if (!need.every((w) => has.has(w))) return false;
    const s = readSpecs(i);
    return (!p.cpu || CPU[p.cpu].test(s.cpu)) && (!p.ram || s.ram >= Number(p.ram)) && (!p.ssd || s.storage >= Number(p.ssd)) && (!p.year || chipYear(s) >= Number(p.year));
  }).sort((a, b) => a.price - b.price);
}
