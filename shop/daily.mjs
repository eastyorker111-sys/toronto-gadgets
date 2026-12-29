// Laptop of the day: one tested laptop a day, the same one on every channel with the same picture,
// price and words. The day decides the laptop (Toronto time), so the website, the feed and the posts
// all change by themselves at midnight. The plan is app/data/daily.json (scripts/plan-daily.mjs).
import { fitScores, isLaptop, readSpecs, sizeLabel } from "./specs.mjs";
import { conditionBadge } from "./normalize.mjs";

export const SITE = "https://torontogadgets.com";
export const PAGE = "/laptop-of-the-day";
const DAY = 86400000;
export const torontoDay = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
export const addDays = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const dayNumber = (day) => Math.round(Date.parse(`${day}T12:00:00Z`) / DAY);
export const dollars = (cents) => `$${(cents / 100).toLocaleString("en-CA", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

export const canFeature = (i) => isLaptop(i) && i.stock > 0 && i.price > 0 && i.specs.length > 1;

/** The laptop for a day: the planned one, or if it sold or the plan ran out, the next one in stock. */
export function pickFor(day, plan, items) {
  const planned = items.find((i) => i.sku === plan[day] && canFeature(i));
  if (planned) return planned;
  const soon = new Set([1, 2, 3, 4, 5, 6].flatMap((n) => [plan[addDays(day, -n)], plan[addDays(day, n)]]));
  const stock = items.filter(canFeature).sort((a, b) => a.sku.localeCompare(b.sku));
  const pool = stock.filter((i) => !soon.has(i.sku));
  const from = pool.length ? pool : stock;
  return from.length ? from[dayNumber(day) % from.length] : null;
}

const band = (i) => (i.price < 70000 ? "low" : i.price <= 120000 ? "mid" : "high");
const brand = (i) => i.name.split(" ")[0];
/** How much laptop you get for the price, so the strongest offers come first. */
const value = (i) => { const f = fitScores(i); return (f.office + f.creative) / Math.sqrt(i.price); };
/** Adds days to the plan. Never the same laptop twice before every other one had its turn, never the
 * same model within a week, and the price range changes from one day to the next. */
export function extendPlan(plan, items, start, days) {
  const next = { ...plan };
  const stock = items.filter(canFeature);
  const lastSeen = (i) => Object.keys(next).filter((d) => next[d] === i.sku).sort().at(-1) || "";
  const itemOn = (d) => items.find((i) => i.sku === next[d]);
  for (let n = 0; n < days; n++) {
    const day = addDays(start, n);
    if (stock.some((i) => i.sku === next[day])) continue;
    const near = [1, 2, 3, 4, 5, 6].flatMap((k) => [itemOn(addDays(day, -k)), itemOn(addDays(day, k))]).filter(Boolean);
    const yesterday = itemOn(addDays(day, -1));
    const cost = (i) => (near.some((x) => x.name === i.name) ? 100 : 0) + (near.some((x) => x.sku === i.sku) ? 1000 : 0)
      + (yesterday && band(yesterday) === band(i) ? 10 : 0) + (yesterday && brand(yesterday) === brand(i) ? 4 : 0);
    const seen = (i) => Object.values(next).filter((s) => s === i.sku).length;
    const best = [...stock].sort((a, b) => seen(a) - seen(b) || cost(a) - cost(b) || lastSeen(a).localeCompare(lastSeen(b)) || value(b) - value(a) || a.sku.localeCompare(b.sku))[0];
    if (best) next[day] = best.sku;
  }
  return Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
}

// What the buyer is worried about, then how this laptop answers it. Only facts from the listing.
const ANGLES = [
  { on: (i, s) => s.ram >= 64, lines: [["Big files?", `No waiting.`]], why: (s) => `${s.ram} GB of memory means huge projects stay smooth.` },
  { on: (i, s) => i.category === "Workstations" && s.proGraphics, lines: [["3D, CAD or video?", "This one is built for it."], ["Heavy work?", "Bring it on."]], why: () => "It has its own graphics chip, so design and video programs have the power they ask for." },
  { on: (i) => i.category === "2-in-1 & tablets", lines: [["Laptop or tablet?", "Have both."], ["Draw, write, type.", "One device."]], why: () => "Use it as a laptop for work, then as a tablet on the couch or in class." },
  { on: (i, s) => s.ram >= 32 && i.price < 80000, lines: [["32 GB of memory.", "Not a big price."], ["Too many tabs open?", "Keep them all."], ["Tired of a slow laptop?", "Try 32 GB."]], why: (s) => `${s.ram} GB of memory keeps all your tabs, calls and apps moving.` },
  { on: (i, s) => s.screen && s.screen <= 13.8, lines: [["Always on the go?", "Pack light."], ["Work from anywhere?", "Take this one."]], why: () => "It is small and light, so it goes in the bag and comes with you." },
  { on: (i, s) => s.ram >= 32, lines: [["Work piling up?", "This keeps up."], ["Tired of waiting?", "Try 32 GB."], ["Many things at once?", "No problem."]], why: (s) => `${s.ram} GB of memory keeps all your tabs, calls and apps moving.` },
  { on: (i, s) => s.screen >= 15, lines: [["Small screen, tired eyes?", "Go bigger."], ["Need more room?", "Big screen."]], why: (s) => `The ${s.screen}-inch screen gives you room to work side by side.` },
  { on: (i) => i.price < 70000, lines: [["School, office, home.", "One good laptop."], ["Need a good laptop?", "Keep your budget."]], why: () => "It handles school, office work, video calls and movies." },
  { on: () => true, lines: [["Need a laptop you can trust?", "We checked it."]], why: () => "It is ready for work, school and everything in between." },
];
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Everything a post, a card or a video says about a laptop. */
export function story(item) {
  const s = readSpecs(item);
  const a = ANGLES.find((x) => x.on(item, s));
  const [hook, hook2] = a.lines[hash(item.sku) % a.lines.length];
  const grade = conditionBadge(item.condition);
  const facts = [s.cpu, s.ram && `${s.ram} GB memory`, s.storage && `${sizeLabel(s.storage)} SSD`, s.gpu, s.screen && !item.name.includes(`${s.screen}`) && `${s.screen}″ screen`, s.touch && "Touch screen"].filter(Boolean);
  return { hook, hook2, why: a.why(s), grade, facts, price: dollars(item.price), tested: item.condition.startsWith("Tested") };
}

const TAGS = { Lenovo: "#ThinkPad #Lenovo", Dell: "#Dell", HP: "#HP", Microsoft: "#Surface", Apple: "#MacBook" };
const PROMISE = "We check every device ourselves and do the hard part, so you just open it and go. 15-day warranty, because we know our products.";
/** The words for a channel. `link` is off for Facebook and Instagram, where the picture shows the website. */
export function caption(item, channel) {
  const t = story(item);
  const facts = t.facts.join(", ");
  const what = `${item.name}: ${facts}. ${t.grade}. ${t.price} plus tax.`;
  const note = item.photoNote ? "The picture shows a similar one. Ask us and we'll send photos of this exact laptop.\n\n" : "";
  if (channel === "pin") return `${t.hook} ${t.hook2} ${what} ${t.why} ${PROMISE} Free pickup in Toronto, or tracked shipping across Canada.`;
  if (channel === "google") return `Laptop of the day: ${what}\n\n${t.why}\n\n${PROMISE}\n\nFree pickup in Toronto, or tracked shipping across Canada.`;
  if (channel === "youtube") return `${t.hook} ${t.hook2}\n\n${what}\n${t.why}\n\n${PROMISE}\n\nSee it: ${SITE}/shop/${item.slug}\nCall or WhatsApp (437) 237-6895\nFree pickup in Toronto, or tracked shipping across Canada.\n\n#Shorts #Toronto #laptop`;
  return `${t.hook} ${t.hook2}\n\nToday's laptop is the ${what}\n\n${t.why}\n\n${PROMISE}\n\n${note}Free pickup in Toronto, or tracked shipping across Canada. Not the one for you? Tell us what you need and we'll help you find it.\n\nMessage us or call (437) 237-6895.\nTG Toronto Gadgets\n\n#Toronto #LaptopOfTheDay ${t.tested ? "#UsedLaptop" : "#NewLaptop"} ${TAGS[brand(item)] || "#Laptop"}`;
}
export const videoTitle = (item) => { const t = story(item); return `${item.name}, ${t.price} | Laptop of the day, Toronto`.slice(0, 95); };

const xml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Feed lines for the last week, newest first. `media` is app/data/laptop-media.json. */
export function feedLines(day, plan, items, media, start = "", days = 7) {
  return Array.from({ length: days }, (_, n) => addDays(day, -n)).filter((d) => d >= start).map((d) => {
    const i = pickFor(d, plan, items), m = i && media[i.sku];
    if (!m?.card) return "";
    const t = story(i), url = `${SITE}/shop/${i.slug}`;
    return `  <item>
    <title>${xml(`${i.name}, ${t.price}: laptop of the day in Toronto`)}</title>
    <link>${url}</link>
    <guid isPermaLink="false">laptop-of-the-day-${d}</guid>
    <pubDate>${new Date(`${d}T12:00:00Z`).toUTCString()}</pubDate>
    <description>${xml(caption(i, "pin"))}</description>
    <enclosure url="${SITE}${m.card}" length="${m.cardBytes}" type="image/jpeg"/>
  </item>`;
  }).filter(Boolean);
}
/** Puts today's lines at the top of the site's feed, which Pinterest and feed readers already follow. */
export const withDaily = (feed, lines) => (lines.length ? feed.replace(/\n {2}<item>/, `\n${lines.join("\n")}\n  <item>`) : feed);
