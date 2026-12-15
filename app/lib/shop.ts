// Shared shop helpers. Product data comes from Square: app/data/shop.json is refreshed at every
// build (scripts/sync-square.mjs) and /api/shop/catalog gives live prices and stock in the browser.
import snapshot from "../data/shop.json";

export type ShopItem = {
  id: string; variationId: string; slug: string; name: string; category: string;
  price: number; currency: string; condition: string; specs: string[];
  image: string | null; imageId: string | null; cover?: boolean; photoNote?: string; localImage?: string | null; stock: number; sku: string;
};
export const shopItems = (snapshot as { items: ShopItem[] }).items;
export const shopCategories = ["Business laptops", "Workstations", "2-in-1 & tablets", "Desktops", "Phones"]
  .filter((c) => shopItems.some((i) => i.category === c));

export const money = (cents: number) =>
  (cents / 100).toLocaleString("en-CA", { style: "currency", currency: "CAD", minimumFractionDigits: cents % 100 ? 2 : 0 });

export const isTested = (c: string) => c.startsWith("Tested");
export function conditionBadge(condition: string) {
  const m = /^Tested & used.*\((\w+)\)/.exec(condition || "");
  return m ? `Tested & used · ${m[1]}` : condition || "";
}

const categoryArt: Record<string, string> = {
  "Business laptops": "/categories/laptops.png", Workstations: "/categories/workstations.png",
  "2-in-1 & tablets": "/categories/mobile.png", Desktops: "/categories/workstations.png", Phones: "/categories/mobile.png",
};
/** Local optimised photo when the build downloaded it, else Square's URL, else category artwork. */
export function photo(item: ShopItem): { src: string; placeholder: boolean; cover: boolean } {
  const cover = !!item.cover;
  if (item.localImage) return { src: item.localImage, placeholder: false, cover };
  if (item.image) return { src: item.image, placeholder: false, cover };
  return { src: categoryArt[item.category] || "/categories/laptops.png", placeholder: true, cover: false };
}
export const productHref = (item: ShopItem) =>
  shopItems.some((s) => s.slug === item.slug) ? `/shop/${item.slug}` : `/shop/item?id=${item.id}`;

export const FULFILMENT = [
  { key: "pickup", label: "Pickup in Toronto", fee: 0, note: "We confirm a time by text or WhatsApp." },
  { key: "gta", label: "GTA delivery", fee: 1500, note: "Same or next business day." },
  { key: "ship", label: "Ship in Canada", fee: 2000, note: "Tracked, 2–5 business days." },
] as const;
export type FulfilmentKey = (typeof FULFILMENT)[number]["key"];
export const HST = 0.13;
