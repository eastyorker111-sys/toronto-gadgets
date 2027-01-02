// Helpers that describe shop products for Google: Product structured data on each product page
// and the Google Merchant Center product feed (public/google-shopping-feed.xml, made at build).

import { ZONES, TRANSIT, unitRate } from "./shipping.mjs";
import { conditionBadge } from "./normalize.mjs";
import { isComputer, readSpecs } from "./specs.mjs";
import { memoryWords } from "./memory.mjs";
import { googleGalleryOf } from "./sku-gallery.mjs";
import { codesOf } from "./product-codes.mjs";

export const SITE = "https://torontogadgets.com";

// Google Merchant Center does not accept Canadian provinces in <g:region> (every product was
// disapproved: "Invalid region"). For Canada it takes postal codes, and a first-letter prefix with
// a wildcard ("M*") covers a whole province. X is shared by NT and NU, so those use three characters.
// A full three-character code goes in without a wildcard: "X0E*" got every product disapproved ("Invalid ZIP code").
const POSTAL_PREFIX = {
  NL: ["A"], NS: ["B"], PE: ["C"], NB: ["E"], QC: ["G", "H", "J"], ON: ["K", "L", "M", "N", "P"],
  MB: ["R"], SK: ["S"], AB: ["T"], BC: ["V"], NT: ["X0E", "X0G", "X1A"], NU: ["X0A", "X0B", "X0C"], YT: ["Y"],
};

// Brand names as they start a product name. Longest first so "Best Buy Essentials" wins over "Best".
const BRANDS = [
  "Best Buy Essentials", "Xtrike Me", "Motorola", "TP-Link", "PopSockets", "Microsoft", "Logitech", "Insignia", "Digipower",
  "Choetech", "Blueseed", "Groovies", "Samsung", "Corsair", "Lenovo", "Belkin", "Google", "Monster", "Miccell",
  "Mophie", "Fitbit", "Apple", "Sudio", "Emtec", "Mixie", "Dell", "Doro", "Sony", "Hoco", "T&G", "JBL", "HP", "LG",
];
/** Brand of a product from its name, or "" for unbranded items (cases, cables of mixed brands). */
export function brandOf(name) {
  const n = name.trim();
  return BRANDS.find((b) => n.toLowerCase().startsWith(b.toLowerCase() + " ")) || "";
}

/** Google only knows new, used and refurbished. Open box items are sold as used. Never "refurbished". */
export const googleCondition = (condition) => (condition === "New" ? "new" : "used");
export const schemaCondition = (condition) =>
  condition === "New" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition";

/** Short condition words for titles, e.g. "Tested & used (Excellent)". */
export function conditionWords(condition) {
  const m = /^Tested & used.*\((\w+)\)/.exec(condition || "");
  return m ? `Tested & used, ${conditionBadge(condition).replace(" · ", " ")}` : condition || "";
}

/** Absolute photo URL Google can fetch, or "" when the product has no photo yet. */
export function imageUrl(item) {
  if (item.localImage) return SITE + item.localImage;
  if (item.image?.startsWith("/")) return SITE + item.image;
  return item.image || "";
}

/** Photo cards carry our label, which Google refuses, so those items use their cut-out on white. */
export const needsPlainPhoto = (item) => !googleGalleryOf(item.sku).length && !!item.cover && !!item.float;

/** Every photo Google gets for this item, main one first. */
export function googleImages(item) {
  const more = googleGalleryOf(item.sku).map((src) => SITE + src);
  if (more.length) return more;
  if (needsPlainPhoto(item)) return [`${SITE}/google-img/${item.sku}.jpg`];
  return [imageUrl(item)].filter(Boolean);
}

export const productUrl = (item) => `${SITE}/shop/${item.slug}`;

// The kind of product, added to titles when the name doesn't say it, because buyers search for it
// ("used ThinkPad laptop", "Surface Pro 2-in-1").
const KIND = { "Business laptops": "Laptop", Workstations: "Workstation Laptop", "2-in-1 & tablets": "2-in-1 Laptop", Desktops: "Workstation" };
export function productKind(item) {
  const k = KIND[item.category];
  if (!k) return "";
  const n = item.name.toLowerCase();
  if (k === "2-in-1 Laptop" && /2-in-1|detachable/.test(n)) return "Laptop";
  if (/laptop|macbook|imac|workstation/.test(n)) return "";
  return k;
}
/** "Used " for tested items, because that is the word buyers type. Never "refurbished". */
export const usedPrefix = (item) => (item.condition?.startsWith("Tested") ? "Used " : "");
export const nameWithKind = (item) => [item.name, productKind(item)].filter(Boolean).join(" ");

/** Page title details: processor, then memory and storage, e.g. "i7-12800H, 32 GB RAM, 512 GB SSD".
 * Two listings that would still share a title get the first spec only they have (e.g. "4K screen"). */
const titleSpecs = (item) => {
  const memory = item.specs.filter((s) => /\b\d+ ?[GT]B (RAM|SSD)\b/i.test(s));
  const first = item.specs.find((s) => /core|\bi[3579]\b|\bi[3579]-|ryzen|\bM\d\b|xeon/i.test(s)) || item.specs.find((s) => !memory.includes(s));
  return [first, ...memory].filter(Boolean);
};
export function pageTitle(item, items) {
  const base = (i) => `${nameWithKind(i)}|${titleSpecs(i).join(", ")}|${i.price}`;
  const twins = items.filter((i) => i.id !== item.id && base(i) === base(item));
  const own = twins.length ? item.specs.find((s) => !titleSpecs(item).includes(s) && !twins.some((t) => t.specs.includes(s))) || conditionWords(item.condition) : "";
  // 32GB or more is what people search for, so it goes right after the name, before Google cuts the title.
  const big = memoryWords(item);
  const specs = big ? titleSpecs(item).filter((s) => !/\bGB RAM\b/i.test(s)) : titleSpecs(item);
  return [nameWithKind(item), big, ...specs, own].filter(Boolean).join(", ");
}

export function productTitle(item) {
  // 32GB or more goes right after the name, as on the page title, because that is what people search for.
  const big = memoryWords(item);
  const first = item.specs.filter((s) => !/^we confirm/i.test(s)).slice(0, 3);
  const specs = [big, ...(big ? first.filter((s) => !/\d ?GB RAM\b/i.test(s)) : first)].filter(Boolean).join(", ");
  const cond = conditionWords(item.condition);
  return [nameWithKind(item) + (specs ? `, ${specs}` : ""), cond && cond !== "New" ? cond : ""].filter(Boolean).join(" – ").slice(0, 150);
}

/** Facts Google can filter on (processor, memory, screen...). Only what the listing says, never guessed. */
export function computerFacts(item) {
  if (!isComputer(item)) return [];
  const s = readSpecs(item);
  const size = (n) => (n >= 1024 ? `${n / 1024} TB` : `${n} GB`);
  return [
    ["Processor", s.cpuLabel],
    ["Memory", s.ram ? `${s.ram} GB RAM` : ""],
    ["Storage", s.storage ? `${size(s.storage)} SSD` : ""],
    ["Graphics", s.graphics],
    ["Screen size", s.screen ? `${s.screen} inches` : ""],
    ["Touch screen", s.touch ? "Yes" : ""],
  ].filter(([, v]) => v);
}

/** Short selling points Google can show under a product. True for every item with that condition. */
export function highlights(item) {
  const phoneOnly = /phone only/i.test(item.blurb || "");
  return [
    item.condition?.startsWith("Tested") ? "Tested by hand in Toronto before it was listed" : "Checked by us before it ships",
    "15-day Toronto Gadgets warranty for a major defect",
    "Free pickup in Toronto, or tracked Canada Post shipping",
    item.specs.length ? item.specs.slice(0, 4).join(", ") : "",
    phoneOnly ? "Phone only, no charger or box" : "",
  ].filter(Boolean).map((h) => h.slice(0, 150));
}

export function productDescription(item) {
  const cond = item.condition.startsWith("Tested")
    ? `Tested and used, ${conditionBadge(item.condition)}. Fully tested. The price is based on the device's condition.`
    : item.condition === "Open box" ? "Open box." : "New.";
  return [
    item.blurb,
    item.specs.length ? `Specs: ${item.specs.join(", ")}.` : "",
    ...(isComputer(item) ? [`${nameWithKind(item)}: ${computerFacts(item).map(([k, v]) => `${k.toLowerCase()} ${v}`).join(", ")}.`] : []),
    cond,
    item.photoNote,
    `Sold by Toronto Gadgets, an independent reseller${brandOf(item.name) ? ` not affiliated with ${brandOf(item.name)}` : ""}. Every device is sourced locally, checked and graded before sale.`,
    "Comes with our 15-day Toronto Gadgets warranty: repair, replacement or refund for a major defect.",
    "Free pickup in Toronto or Canada Post tracked shipping across Canada.",
  ].filter(Boolean).join(" ").slice(0, 5000);
}

// Shipping (Canada Post, tracked) and returns, matching the cart (shop/shipping.mjs) and the /returns page.
export const HANDLING_DAYS = [0, 1];
export const RETURN_DAYS = 15;

/** Path to the page, for Google's breadcrumb line. `family` is the matching /used page, if any. */
export function breadcrumbJsonLd(item, family) {
  const steps = [["Home", `${SITE}/`], family ? [`${family.heading} in Toronto`, `${SITE}/used/${family.slug}`] : ["Shop", `${SITE}/shop`], [item.name, productUrl(item)]];
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: steps.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url })) };
}

/** schema.org Product for a product page. */
export function productJsonLd(item, category) {
  const images = googleImages(item);
  const brand = brandOf(item.name);
  const codes = codesOf(item);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    sku: item.sku,
    category,
    url: productUrl(item),
    description: productDescription(item),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    ...(codes?.mpn ? { mpn: codes.mpn } : {}),
    ...(codes?.gtin ? { gtin: codes.gtin } : {}),
    ...(images.length ? { image: images } : {}),
    offers: {
      "@type": "Offer",
      url: productUrl(item),
      priceCurrency: item.currency || "CAD",
      price: (item.price / 100).toFixed(2),
      availability: item.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: schemaCondition(item.condition),
      seller: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Toronto Gadgets" },
      shippingDetails: Object.entries(ZONES).map(([zone, z]) => ({
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: unitRate(item.category, zone), currency: "CAD" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "CA", addressRegion: z.provinces },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: HANDLING_DAYS[0], maxValue: HANDLING_DAYS[1], unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: TRANSIT[zone][0], maxValue: TRANSIT[zone][1], unitCode: "DAY" },
        },
      })),
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "CA",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: RETURN_DAYS,
        returnMethod: "https://schema.org/ReturnByMail",
        merchantReturnLink: `${SITE}/returns`,
      },
    },
  };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Google Merchant Center RSS 2.0 feed. Products without a photo are left out (Google requires one).
 * `image` picks another photo per product and `noCode` says which ones to mark as having no product code.
 * Products with a confirmed maker code (shop/product-codes.mjs) send that code instead. */
export function merchantFeed(items, catLabel = (c) => c, { image = (i) => googleImages(i)[0] || "", noCode = () => true, details = true } = {}) {
  const rows = items.filter((i) => image(i) && i.price > 0).map((i) => {
    const brand = brandOf(i.name);
    const codes = codesOf(i);
    return `  <item>
    <g:id>${esc(i.sku || i.id)}</g:id>
    <title>${esc(productTitle(i))}</title>
    <description>${esc(productDescription(i))}</description>
    <link>${esc(productUrl(i))}</link>
    <g:image_link>${esc(image(i))}</g:image_link>
${details ? googleImages(i).slice(1, 11).map((u) => `    <g:additional_image_link>${esc(u)}</g:additional_image_link>\n`).join("") : ""}    <g:condition>${googleCondition(i.condition)}</g:condition>
    <g:availability>${i.stock ? "in_stock" : "out_of_stock"}</g:availability>
    <g:price>${(i.price / 100).toFixed(2)} ${i.currency || "CAD"}</g:price>
${brand ? `    <g:brand>${esc(brand)}</g:brand>\n` : ""}${codes?.gtin ? `    <g:gtin>${codes.gtin}</g:gtin>\n` : ""}${codes?.mpn ? `    <g:mpn>${esc(codes.mpn)}</g:mpn>\n` : ""}${!codes && noCode(i) ? "    <g:identifier_exists>no</g:identifier_exists>\n" : ""}    <g:product_type>${esc(catLabel(i.category))}</g:product_type>
${details ? computerFacts(i).map(([k, v]) => `    <g:product_detail><g:section_name>Specs</g:section_name><g:attribute_name>${k}</g:attribute_name><g:attribute_value>${esc(v)}</g:attribute_value></g:product_detail>\n`).join("") : ""}${details ? highlights(i).map((h) => `    <g:product_highlight>${esc(h)}</g:product_highlight>\n`).join("") : ""}${Object.entries(ZONES).flatMap(([zone, z]) => z.provinces.flatMap((pr) => POSTAL_PREFIX[pr].map((pc) => `    <g:shipping><g:country>CA</g:country><g:postal_code>${pc.length === 3 ? pc : `${pc}*`}</g:postal_code><g:service>Canada Post tracked</g:service><g:price>${unitRate(i.category, zone)} CAD</g:price>${details ? `<g:min_handling_time>${HANDLING_DAYS[0]}</g:min_handling_time><g:max_handling_time>${HANDLING_DAYS[1]}</g:max_handling_time><g:min_transit_time>${TRANSIT[zone][0]}</g:min_transit_time><g:max_transit_time>${TRANSIT[zone][1]}</g:max_transit_time>` : ""}</g:shipping>`))).join("\n")}
  </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>Toronto Gadgets shop</title>
  <link>${SITE}/shop</link>
  <description>Tested used laptops and new tech accessories from Toronto Gadgets.</description>
${rows.join("\n")}
</channel>
</rss>
`;
}
