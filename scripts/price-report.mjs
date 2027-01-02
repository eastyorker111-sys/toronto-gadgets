// Takes a dated snapshot of our own used-laptop prices for /price-report and its CSV.
// Run by hand for a new edition: node scripts/price-report.mjs 2027-01-01  (the numbers then stay frozen).
// Then update the sourced figures in app/price-report/page.tsx: every one needs its source and date.
import { readFile, writeFile } from "node:fs/promises";

const date = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) throw new Error("usage: node scripts/price-report.mjs YYYY-MM-DD [catalog.json]");
const { items } = process.argv[3] ? JSON.parse(await readFile(process.argv[3], "utf8")) : await (await fetch("https://torontogadgets.com/api/shop/catalog")).json();
const KINDS = ["Business laptops", "Workstations", "2-in-1 & tablets"];
const size = (i, re) => i.specs.map((s) => s.match(re)?.[1]).find(Boolean);
const laptops = items
  .filter((i) => i.stock > 0 && KINDS.includes(i.category) && /^(Tested & used|Open box)/.test(i.condition))
  .map((i) => ({ name: i.name, ram: Number(size(i, /^(\d+) GB RAM/)), storage: size(i, /^(.+) SSD$/) || "", condition: i.condition, price: i.price / 100 }))
  .sort((a, b) => a.ram - b.ram || a.price - b.price);
if (laptops.some((l) => !l.ram)) throw new Error("a laptop has no memory size");
const median = (p) => (p.length % 2 ? p[(p.length - 1) / 2] : (p[p.length / 2 - 1] + p[p.length / 2]) / 2);
const row = (list) => { const p = list.map((l) => l.price).sort((a, b) => a - b); return { count: p.length, low: p[0], median: median(p), high: p.at(-1) }; };
const sizes = [...new Set(laptops.map((l) => l.ram))].map((ram) => ({ ram, ...row(laptops.filter((l) => l.ram === ram)) }));
const prices32 = laptops.filter((l) => l.ram === 32).map((l) => l.price);
await writeFile("app/data/price-report.json", JSON.stringify({ date, all: row(laptops), sizes, prices32 }, null, 1) + "\n");
const cell = (v) => (/[",]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v);
await writeFile(`public/press/used-laptop-prices-${date}.csv`, [["Model", "Memory (GB)", "Storage (SSD)", "Condition", "Price (CAD, before tax)"], ...laptops.map((l) => [l.name, l.ram, l.storage, l.condition, l.price])].map((r) => r.map(cell).join(",")).join("\n") + "\n");
console.log(`price report ${date}: ${laptops.length} laptops`);
