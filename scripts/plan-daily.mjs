// Fills app/data/daily.json so the next 8 weeks each have a laptop. Safe to run any time: days that
// still have a laptop in stock stay as they are.   node scripts/plan-daily.mjs [first-day]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { extendPlan, torontoDay } from "../shop/daily.mjs";
const file = "app/data/daily.json";
const { items } = JSON.parse(readFileSync("app/data/shop.json", "utf8"));
const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { start: process.argv[2] || torontoDay(), days: {} };
const today = torontoDay();
const days = extendPlan(old.days, items, today > old.start ? today : old.start, 56);
writeFileSync(file, `${JSON.stringify({ start: old.start, days }, null, 1)}\n`);
console.log(`plan-daily: ${Object.keys(days).length} days, to ${Object.keys(days).at(-1)}`);
