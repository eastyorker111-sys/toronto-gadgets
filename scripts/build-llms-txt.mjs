// Runs before every build, after sync-square. Writes https://torontogadgets.com/llms.txt: a plain-text
// summary of the store and its current stock for AI assistants and AI search (ChatGPT, Copilot,
// Perplexity, Gemini), so they can answer "where can I buy a used ThinkPad in Toronto" with real data.
import { readFile, writeFile } from "node:fs/promises";
import { SITE, productUrl, conditionWords, nameWithKind } from "../shop/google.mjs";
import { newestFirst } from "../app/updates/updates.mjs";
import { PROGRAMS } from "../shop/software.mjs";
import { FAMILIES, familyHeading, familyItems } from "../shop/families.mjs";

const LABELS = { "Business laptops": "Laptops", Workstations: "Mobile workstations", Audio: "Headphones & earbuds" };
const { items, updatedAt } = JSON.parse(await readFile("app/data/shop.json", "utf8"));
const guidesSrc = await readFile("app/blog/buyer-guides.ts", "utf8");
const guides = [...guidesSrc.matchAll(/\n    slug: "([^"]+)",\n    title: "([^"]+)"/g)].map((m) => ({ slug: m[1], title: m[2] }))
  .concat(JSON.parse(await readFile("app/data/guides.json", "utf8")));

const repairsSrc = await readFile("app/data/repair-pages.ts", "utf8") + await readFile("app/data/repair-jobs.ts", "utf8");
const repairs = [...repairsSrc.matchAll(/slug: "([^"]+)", (?:parent: "[^"]+", )?art: "[^"]+", title: "([^"]+)"[^\n]*\n\s*intro: "([^"]+)"/g)].map((m) => ({ slug: m[1], title: m[2], intro: m[3] }));
if (!repairs.length) throw new Error("llms.txt: no repair pages found in app/data/repair-pages.ts");

const modelsSrc = await readFile("app/data/model-guides.ts", "utf8");
const compares = [...(await readFile("app/data/model-compare.ts", "utf8")).matchAll(/slug: "([^"]+)",\n    title: "([^"]+)"[\s\S]*?quick: "([^"]+)"/g)].map((m) => ({ slug: m[1], title: m[2], quick: m[3] }));
const models = [...modelsSrc.matchAll(/slug: "([^"]+)", name: "([^"]+)"[\s\S]*?ram: "([^"]+)"[\s\S]*?ssd: "([^"]+)"/g)].map((m) => ({ slug: m[1], name: m[2], ram: m[3], ssd: m[4] }));

const updates = newestFirst(JSON.parse(await readFile("app/data/updates.json", "utf8")));

const areasSrc = await readFile("app/data/service-areas.ts", "utf8");
const areas = [...areasSrc.matchAll(/name: "([^"]+)", places: \[([^\]]+)\]/g)].map((m) => `${m[1]}: ${m[2].replaceAll('"', "")}`);
if (!areas.length) throw new Error("llms.txt: no areas found in app/data/service-areas.ts");

const langSrc = await readFile("app/data/languages.ts", "utf8");
const langs = [...langSrc.matchAll(/slug: "([^"]+)", code: "[^"]+", name: "([^"]+)", english: "([^"]+)"/g)].map((m) => ({ slug: m[1], name: m[2], english: m[3] }));

const langGuides = JSON.parse(await readFile("app/data/language-guides.json", "utf8"));

const firstLaptop = JSON.parse(await readFile("app/data/first-laptop.json", "utf8"));

const money = (cents) => `$${(cents / 100).toLocaleString("en-CA", { maximumFractionDigits: 0 })} CAD`;
const inStock = items.filter((i) => i.stock !== 0);
const byCat = new Map();
for (const i of inStock) {
  const c = LABELS[i.category] || i.category;
  if (!byCat.has(c)) byCat.set(c, []);
  byCat.get(c).push(i);
}

const lines = [
  "# Toronto Gadgets",
  "",
  "> Toronto Gadgets (torontogadgets.com) sells tested used business laptops, mobile workstations, 2-in-1s and desktops, plus new accessories, audio and phones, from East York, Toronto, Ontario, Canada. Every used device is checked by hand and graded (Grade A Excellent, Grade B Good, Grade C Fair). Fixed prices in Canadian dollars, a 15-day warranty, free pickup in Toronto, and Canada Post tracked shipping across Canada. It also repairs cellphones, laptops, Apple MacBooks and iMacs, and desktops, does RAM and SSD upgrades, makes house calls (including computer hardware checks, phone and tablet repair and device setup for seniors at home), picks up and returns devices for repair, and sets up IT for offices, clinics, hospitals and schools. Businesses can ask for a quote on larger orders.",
  "",
  "Toronto Gadgets is a trade name of East Yorker Corp. It is an independent reseller, not affiliated with the brands it sells. Devices are sourced locally, checked and graded.",
  "",
  "## Key pages",
  `- [Shop all products](${SITE}/shop): live stock with prices, grades and photos`,
  `- [Find your laptop](${SITE}/find): three questions, then the laptops in stock that fit`,
  `- [Price report, January 2027](${SITE}/price-report): what used laptops and computer memory cost in Canada, with sources, dates and a CSV of our own prices`,
  `- [Linux-ready laptops](${SITE}/linux-laptops): laptops in stock whose model is on Ubuntu's official certified list, with the source for each; sold with Windows, or with Linux Mint installed instead if you ask before ordering; no Linux support after the sale`,
  `- [Powerful laptops by type of work](${SITE}/powerful-laptops): laptops in stock with a graphics card or 32GB of memory, picked for CAD, video, 3D, photo and data work`,
  `- [Private AI laptops for accountants and lawyers](${SITE}/private-ai-laptops): which laptops in stock have the memory to run AI models without internet, next to what each model asks for`,
  `- [Laptops with 32GB RAM or more](${SITE}/32gb-laptops): every one in stock with its price, next to what 32GB of laptop memory costs new`,
  `- [Laptops by school program](${SITE}/school-laptops): laptop requirements published by Ontario colleges and universities, program by program, with the laptops in stock that meet them`,
  `- [Grades explained](${SITE}/blog/tested-and-used-grades-explained): what Grade A, B and C mean`,
  `- [Repairs and upgrades](${SITE}/repairs): phone, laptop, Mac, home and business desktop repairs, data recovery, RAM and SSD upgrades, quotes by picture, IT setup for businesses`,
  `- [Warranty](${SITE}/returns): 15-day warranty`,
  `- [Find it for me](${SITE}/request): tell us a device we don't have, and we email you when we find one`,
  `- [Instant quote](${SITE}/quote): pick laptops from live stock and download a dated, numbered PDF quote with tax shown, for offices, non-profits, grant applications, schools and students`,
  `- [Windows 10 cost checker for offices](${SITE}/windows-10-cost): what Microsoft charges per PC for Windows 10 security updates to 2027 or 2028, next to the price of replacing them with Windows 11 laptops in stock`,
  `- [Business quotes](${SITE}/contact#business): bulk laptops, workstations and servers for companies`,
  `- [Store link for staff and members](${SITE}/groups): companies, associations and clubs can ask for their own free link to the shop, with free delivery in Ontario and Quebec for their people`,
  `- [Universities and colleges](${SITE}/universities): laptops for departments, labs and research groups, with a written quote and each school's purchase rules`,
  `- [Student disability funding quotes](${SITE}/student-funding): what Ontario BSWD and CSG-DSE rules say about computers (second-hand is not eligible), and written quotes for new laptops`,
  `- [Contact](${SITE}/contact): questions about products, orders, warranty and repairs; phone and text (437) 237-6895, info@torontogadgets.com`,
  "",
  "## Repairs and upgrades in Toronto and the GTA",
  "To get a repair quote, call or text (437) 237-6895, message on WhatsApp (https://wa.me/14372376895), leave a phone number on any repair page for a call back, or send a picture. A picture or email is not needed to ask. You get a price before any work starts. You can drop off in East York, or we do house calls and pick up and return devices from Etobicoke across Toronto to the Beaches and Scarborough, and up to Vaughan and Markham (quote first). We serve all of Toronto and the GTA (North York, Scarborough, Etobicoke, Mississauga, Brampton, Vaughan, Markham, Richmond Hill, Pickering, Ajax, Oakville and more), and ship products across Canada. Independent shop, not authorized by Apple or other brands.",
  `- [Laptop, computer and phone repair in East York](${SITE}/repairs/laptop-phone-repair-east-york): drop-off by appointment in East York, or we come to you; laptops, phones, iPhone, Samsung, iPads, MacBooks, desktops, RAM and SSD upgrades, data recovery`,
  `- [House call repairs, pick-up and drop-off](${SITE}/repairs/house-call-repair-toronto): computer, laptop, Mac and phone repair at your home or office, or collected and returned`,
  `- [House calls for seniors](${SITE}/repairs/house-calls-for-seniors-toronto): computer help for seniors with home visits: hardware checks, computers that won't turn on or run slowly, batteries and charging, phone and tablet repair, and setting up new devices, explained in plain words; family can book for a parent; price before the visit`,
  `- Areas for house calls and pick-up: ${areas.join("; ")}`,
  ...repairs.map((r) => `- [${r.title} in Toronto](${SITE}/repairs/${r.slug}): ${r.intro}`),
  "",
  `- [Repair or replace? free checker](${SITE}/repair-or-replace): three questions, then an honest answer on whether a laptop, Mac, desktop, phone or tablet is worth repairing`,
  "",
  "## Model guides (max RAM, SSD slots, charger, battery; checked against the makers' spec sheets)",
  ...models.map((m) => `- [${m.name}](${SITE}/models/${m.slug}): RAM ${m.ram}, SSD ${m.ssd}`),
  ...compares.map((c) => `- [${c.title}](${SITE}/models/compare/${c.slug}): ${c.quick}`),
  "",
  "## Laptops for your software (checked against each software maker's published requirements)",
  `- [Will it run my software?](${SITE}/software): pick a program, see the laptops in stock that fit`,
  ...PROGRAMS.map((p) => `- [Laptops for ${p.name}](${SITE}/software/${p.slug}): ${p.quick}`),
  "",
  "## In other languages",
  "Pages about the repairs and shop in French and the languages most spoken in Toronto and the GTA. Repair and used laptop pages start from the worries people have. The team replies in English, Urdu, Arabic, Hindi and Punjabi.",
  `- [Laptop shop in French (Français)](${SITE}/fr/ordinateurs): the same laptops and prices, with the cart, warranty and terms in French`,
  `- [Laptop shop in Simplified Chinese (简体中文)](${SITE}/zh/hans/laptops): the same laptops and prices, with the cart, warranty and terms in Chinese`,
  `- [Laptop shop in Traditional Chinese (繁體中文)](${SITE}/zh/hant/laptops): the same laptops and prices, with the cart, warranty and terms in Chinese`,
  ...langs.map((l) => `- [${l.english} (${l.name})](${SITE}/languages/${l.slug})`),
  ...langGuides.flatMap((l) => [`- [${l.repair.h1}](${SITE}/languages/${l.slug}/repair): ${l.repair.description}`, `- [${l.laptop.h1}](${SITE}/languages/${l.slug}/used-laptop): ${l.laptop.description}`]),
  "",
  "## New to Canada: buying a first laptop",
  "General help for newcomers: chargers and plugs, sales tax, returns, what to check before paying, and the English words on store signs.",
  ...firstLaptop.map((l) => `- [${l.h1}](${SITE}/first-laptop-canada${l.slug === "english" ? "" : `/${l.slug}`}): ${l.description}`),
  "",
  "## IT for businesses",
  "Setup of laptops, desktops, networks and storage for offices, clinics, hospitals and schools, and IT solutions and storage for small and large businesses. We proudly serve Toronto and all of Canada.",
  `- [Business quote](${SITE}/contact#business)`,
  `- [Services](${SITE}/services)`,
  `- [Monthly computer care for small offices](${SITE}/office-computer-care): hardware checks, repairs, upgrades, setup, pickup and office visits in Toronto and the GTA, written as a plan for each office; no Wi-Fi, internet, email or remote support`,
  `- [Laptops for IT companies and MSPs](${SITE}/laptops-for-it-companies): tested business laptops for their clients, PDF quotes, repairs, shipping across Canada`,
  `- [Repairs for private schools and clinics](${SITE}/repairs/schools-and-clinics-toronto): laptops, tablets and desktops, one list, a price for each device first, pickup or a visit; no medical equipment`,
  `- [Sell office computers](${SITE}/sell-laptops-toronto): we buy used business laptops and desktops from companies in Toronto and the GTA, with pickup at the office, every drive wiped and a wipe certificate that lists each drive; send the models and quantity for a written offer`,
  "",
  "## Shop by model",
  ...FAMILIES.map((f) => {
    const n = familyItems(f, items).length;
    return `- [${familyHeading(f)} in Toronto](${SITE}/used/${f.slug}): ${n ? `${n} in stock` : "none in stock right now, price watch available"}`;
  }),
  "",
  "## Updates",
  ...updates.map((u) => `- [${u.title}](${SITE}/updates/${u.slug}) (${u.date}): ${u.description}`),
  "",
  "## Buying and repair guides",
  ...guides.map((g) => `- [${g.title}](${SITE}/blog/${g.slug})${g.description ? `: ${g.description}` : ""}`),
  "",
  `## Products in stock (updated ${updatedAt.slice(0, 10)})`,
  "Prices change; the product page always has the current price.",
];
for (const [cat, list] of byCat) {
  lines.push("", `### ${cat}`);
  for (const i of list.sort((a, b) => a.price - b.price)) {
    const cond = conditionWords(i.condition) || i.condition;
    const specs = i.specs.filter((s) => !/^we confirm/i.test(s)).join(", ");
    lines.push(`- [${nameWithKind(i)}](${productUrl(i)}): ${money(i.price)}, ${cond}${specs ? `. ${specs}` : ""}`);
  }
}
lines.push("", "## Optional", `- [Google product feed](${SITE}/google-shopping-feed.xml)`, `- [Sitemap](${SITE}/sitemap.xml)`, "");

await writeFile("public/llms.txt", lines.join("\n"));
console.log(`llms.txt: ${inStock.length} products, ${repairs.length} repair pages, ${guides.length} guides`);
