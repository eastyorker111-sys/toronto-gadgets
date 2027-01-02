// Laptops offered on /student-funding. Ontario's BSWD / CSG-DSE form says equipment bought
// second-hand is not eligible, so only items whose condition is exactly "New" are listed.
import { isComputer } from "../../shop/specs.mjs";

/** Listed as New in the shop, but at least one is really open box (Dec 31, 2026). Remove once settled. */
export const HOLD = ["TG-020", "TG-022", "TG-023"];
export const eligible = (items) =>
  items.filter((i) => i.condition === "New" && i.stock > 0 && isComputer(i) && !HOLD.includes(i.sku))
    .sort((a, b) => a.price - b.price);
export const quoteHref = (sku) => sku ? `/quote?type=student&qty=1&items=${encodeURIComponent(sku)}:1` : "/quote?type=student&qty=1";
