// Turns Square Catalog + Inventory API responses into the simple product list the shop uses.
// Shared by the build (scripts/sync-square.mjs) and the Worker (worker/shop.ts).

import { SKU_IMAGES } from "./sku-images.mjs";
import { SKU_CARDS } from "./sku-cards.mjs";
import { galleryOf } from "./sku-gallery.mjs";
import { SKU_FLOATS } from "./sku-floats.mjs";

export const SHOP_LOCATION_ID = "4YZBJZ6EVX673"; // Square location "Toronto Gadgets"

export function slugify(name) {
  return name
    .normalize("NFKD")
    .replace(/[″"]/g, "in")
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-");
}

function atLocation(obj, locationId) {
  if (obj.absent_at_location_ids?.includes(locationId)) return false;
  return obj.present_at_all_locations === true || (obj.present_at_location_ids || []).includes(locationId);
}

/**
 * @param {any[]} objects     catalog ITEM objects
 * @param {any[]} related     related objects (CATEGORY, IMAGE)
 * @param {Record<string, number>} stock  variation id -> in-stock quantity at the location
 */
export function normalizeCatalog(objects, related, stock, locationId = SHOP_LOCATION_ID) {
  const byId = new Map(related.map((o) => [o.id, o]));
  const items = [];
  const seen = new Set();
  for (const o of objects) {
    if (o.type !== "ITEM" || o.is_deleted || !atLocation(o, locationId)) continue;
    const d = o.item_data || {};
    if (d.is_archived || d.ecom_visibility === "HIDDEN") continue;
    const variation = (d.variations || []).find(
      (v) => !v.is_deleted && atLocation(v, locationId) && v.item_variation_data?.price_money?.amount > 0
    );
    if (!variation) continue;
    const vd = variation.item_variation_data;
    const categoryId = (d.categories && d.categories[0]?.id) || d.reporting_category?.id || d.category_id;
    const category = byId.get(categoryId)?.category_data?.name || "Other";
    const imageId = (d.image_ids || [])[0];
    const card = SKU_CARDS[vd.sku] || null;
    const image = card || (imageId ? byId.get(imageId)?.image_data?.url || null : null) || SKU_IMAGES[vd.sku] || null;
    // Our own wide product cards (named tgcard-*) fill the frame; other photos are shown whole.
    const cover = !!card || /^tgcard/i.test(byId.get(imageId)?.image_data?.name || "");
    const lines = (d.description_plaintext || d.description || "").split("\n").map((l) => l.trim()).filter(Boolean);
    // A line like "Photo is for illustration only..." becomes a note shown with the photo.
    // No photo, or photos of the exact model: the "for illustration" note does not apply.
    const photoNote = !image || galleryOf(vd.sku).length ? "" : lines.find((l) => /^photo is for illustration/i.test(l)) || "";
    const specLine = lines[0] && !/^condition:/i.test(lines[0]) ? lines[0].replace(/\.$/, "") : "";
    // The first plain sentence after the spec line is the short "about this product" text.
    // Brand voice: never "like new" (say Excellent condition).
    const blurb = (lines.slice(1).find((l) => !/^(condition:|photo is for|sold by|fully tested|prices are|brand new|used item|box has been)/i.test(l)) || "").replace(/\blike[- ]new\b\.?/gi, "Excellent condition.");
    let slug = slugify(d.name);
    if (seen.has(slug)) slug = `${slug}-${slugify(vd.sku || o.id)}`;
    seen.add(slug);
    items.push({
      id: o.id,
      variationId: variation.id,
      slug,
      name: d.name,
      category,
      price: vd.price_money.amount, // cents
      currency: vd.price_money.currency,
      condition: cleanCondition(vd.name),
      specs: specLine ? specLine.split(/,\s*/) : [],
      image,
      imageId: card ? null : imageId || null,
      cover,
      // Cut-out photo (transparent background) in public/tg-float, so the product floats on the page.
      float: SKU_FLOATS.has(vd.sku) ? `/tg-float/${vd.sku}.webp` : null,
      photoNote,
      blurb,
      stock: Math.max(0, Math.floor(stock[variation.id] ?? 0)),
      sku: vd.sku || "",
    });
  }
  return items;
}

/** One wording everywhere: "Tested & used (Excellent|Good|Fair)", "Open box" or "New".
 * Older Square names like "Tested & used – Prestige condition (Good)" are cleaned here. */
export function cleanCondition(name) {
  if (!name || name === "Regular") return "";
  const g = /(Excellent|Good|Fair)/i.exec(name);
  if (/tested|used/i.test(name) && g) return `Tested & used (${g[1][0].toUpperCase()}${g[1].slice(1).toLowerCase()})`;
  if (/open/i.test(name)) return "Open box";
  if (/^new/i.test(name)) return "New";
  return name;
}

/** Short badge text, e.g. "Tested & used · Excellent". */
export function conditionBadge(condition) {
  const m = /^Tested & used.*\((\w+)\)/.exec(condition || "");
  return m ? `Grade ${{ Excellent: "A", Good: "B", Fair: "C" }[m[1]]} · ${m[1]}` : condition || "";
}
