// Laptops with 32GB of memory or more, and the price of buying that memory new.
// Used by /32gb-laptops and by the page title and heading of each such laptop. The Google feed title is separate.
import { isLaptop, readSpecs } from "./specs.mjs";

export const bigMemory = (item) => isLaptop(item) && (readSpecs(item).ram ?? 0) >= 32;
/** Laptops in stock with 32GB or more, lowest price first. */
export const memoryLaptops = (items) => items.filter((i) => i.stock > 0 && bigMemory(i)).sort((a, b) => a.price - b.price || a.sku.localeCompare(b.sku));
/** "32GB RAM", written the way people type it, or "" for anything smaller. */
export const memoryWords = (item) => (bigMemory(item) ? `${readSpecs(item).ram}GB RAM` : "");

// Memory prices move, so a price check is shown for 45 days and then hides itself until it is redone
// (update app/data/memory-prices.json with listings that are new, 32GB, for laptops and in stock).
const KEEP_DAYS = 45;
export const checkIsFresh = (checked, now = new Date()) => {
  const age = (now.getTime() - Date.parse(`${checked}T12:00:00Z`)) / 86400000;
  return age < KEEP_DAYS;
};
export const priceRange = (listings, type) => {
  const p = listings.filter((l) => l.type === type).map((l) => l.price);
  return { low: Math.min(...p), high: Math.max(...p) };
};
