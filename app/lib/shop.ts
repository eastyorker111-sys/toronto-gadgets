// Shared shop helpers. Product data comes from Square: app/data/shop.json is refreshed at every
// build (scripts/sync-square.mjs) and /api/shop/catalog gives live prices and stock in the browser.
import snapshot from "../data/shop.json";

export type ShopItem = {
  id: string; variationId: string; slug: string; name: string; category: string;
  price: number; currency: string; condition: string; specs: string[];
  image: string | null; imageId: string | null; cover?: boolean; float?: string | null; photoNote?: string; blurb?: string; localImage?: string | null; stock: number; sku: string;
};
export const shopItems = (snapshot as { items: ShopItem[] }).items;
// The shop is organised in departments. Square category names map to the label shown here.
export const CATEGORY_LABELS: Record<string, string> = {
  "Business laptops": "Laptops", Workstations: "Mobile workstations", Audio: "Headphones & earbuds",
};
export const catLabel = (c: string) => CATEGORY_LABELS[c] || c;
export const DEPARTMENTS: { key: string; label: string; blurb: string; categories: string[] }[] = [
  { key: "computers", label: "Computers", blurb: "Laptops, workstations, 2-in-1s and desktops, checked and tested in Toronto.", categories: ["Laptops", "Mobile workstations", "2-in-1 & tablets", "Desktops"] },
  { key: "audio", label: "Audio", blurb: "New headphones, earbuds and speakers.", categories: ["Headphones & earbuds", "Speakers"] },
  { key: "accessories", label: "Accessories", blurb: "New keyboards, mice, chargers, cables and networking gear.", categories: ["Keyboards & mice", "Charging & power", "Cables & adapters", "Networking"] },
  { key: "phones", label: "Phones & wearables", blurb: "Easy phones, phone accessories and wearables.", categories: ["Phones", "Phone accessories", "Wearables"] },
];
export const departmentOf = (item: { category: string }) =>
  DEPARTMENTS.find((d) => d.categories.includes(catLabel(item.category)))?.key || "accessories";
export const shopCategories = DEPARTMENTS.flatMap((d) => d.categories).filter((c) => shopItems.some((i) => catLabel(i.category) === c));

/** Listings of the same model (same name) are shown as one product with several options. */
export function groupByModel<T extends ShopItem>(items: T[]): { key: string; items: T[] }[] {
  const map = new Map<string, T[]>();
  for (const i of items) { const k = i.name.toLowerCase(); map.set(k, [...(map.get(k) || []), i]); }
  return [...map.entries()].map(([key, list]) => ({ key, items: list.sort((a, b) => Number(!a.stock) - Number(!b.stock) || a.price - b.price) }));
}

export const money = (cents: number) =>
  (cents / 100).toLocaleString("en-CA", { style: "currency", currency: "CAD", minimumFractionDigits: cents % 100 ? 2 : 0 });

export const isTested = (c: string) => c.startsWith("Tested");
export function conditionBadge(condition: string) {
  const m = /^Tested & used.*\((\w+)\)/.exec(condition || "");
  return m ? `Grade ${LETTER[m[1]]} · ${m[1]}` : condition || "";
}

const categoryArt: Record<string, string> = {
  "Business laptops": "/categories/laptops.png", Workstations: "/categories/workstations.png",
  "2-in-1 & tablets": "/categories/mobile.png", Desktops: "/categories/workstations.png", Phones: "/categories/mobile.png",
};
/** Local optimised photo when the build downloaded it, else Square's URL, else category artwork. */
export function photo(item: ShopItem): { src: string; placeholder: boolean; cover: boolean; float?: boolean } {
  // A cut-out photo (transparent background) floats on the page with a shadow, no box.
  if (item.float) return { src: item.float, placeholder: false, cover: false, float: true };
  const cover = !!item.cover;
  if (item.localImage) return { src: item.localImage, placeholder: false, cover };
  if (item.image) return { src: item.image, placeholder: false, cover };
  return { src: categoryArt[item.category] || "/categories/laptops.png", placeholder: true, cover: false };
}
export const productHref = (item: ShopItem) =>
  shopItems.some((s) => s.slug === item.slug) ? `/shop/${item.slug}` : `/shop/item?id=${item.id}`;

// Shipping is Canada Post only, always tracked; the fee depends on the items and province (shop/shipping.mjs).
export const FULFILMENT = [
  { key: "pickup", label: "Pickup in Toronto", note: "We confirm a time by text or WhatsApp." },
  { key: "ship", label: "Canada Post, tracked", note: "Anywhere in Canada. We email your tracking number when it ships." },
] as const;
export type FulfilmentKey = (typeof FULFILMENT)[number]["key"];
export const HST = 0.13;

const LETTER: Record<string, string> = { Excellent: "A", Good: "B", Fair: "C" };
export type Tone = "ok" | "good" | "fair" | "open" | "new";
/** Grade shown on chips and the condition meter. Same colours on every channel:
 * New black, Open box purple, Excellent green, Good blue, Fair amber. Level 1 (Fair) to 5 (New). */
export function grade(condition: string): { label: string; word: string; tone: Tone; level: number } {
  const m = /\((\w+)\)\s*$/.exec(condition || "");
  if (condition?.startsWith("Tested") && m) {
    const w = m[1];
    const tone = w === "Excellent" ? "ok" : w === "Good" ? "good" : "fair";
    return { label: `Grade ${LETTER[w] || ""} · ${w}`, word: w, tone, level: w === "Excellent" ? 3 : w === "Good" ? 2 : 1 };
  }
  if (condition === "Open box") return { label: "Open box", word: "Open box", tone: "open", level: 4 };
  return { label: condition || "New", word: condition || "New", tone: "new", level: 5 };
}
export const GRADE_TEXT: Record<string, string> = {
  New: "Sealed, never used.",
  "Open box": "Box opened, unused or barely used. All accessories included.",
  Excellent: "Used, looks close to new. No marks you can see at arm's length, clean screen, battery 80%+.",
  Good: "Used, light wear. Small scuffs or light scratches on the lid or bottom, screen clean, battery 70%+.",
  Fair: "Used, visible wear, lowest price. Clear scratches or shiny keys, works 100%, battery 60%+.",
};
