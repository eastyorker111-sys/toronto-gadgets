// Helpers that describe shop products for Google: Product structured data on each product page
// and the Google Merchant Center product feed (public/google-shopping-feed.xml, made at build).

export const SITE = "https://torontogadgets.com";

// Brand names as they start a product name. Longest first so "Best Buy Essentials" wins over "Best".
const BRANDS = [
  "Best Buy Essentials", "Xtrike Me", "TP-Link", "PopSockets", "Microsoft", "Logitech", "Insignia", "Digipower",
  "Choetech", "Blueseed", "Groovies", "Samsung", "Corsair", "Lenovo", "Belkin", "Google", "Monster", "Moxell",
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
  return m ? `Tested & used (${m[1]})` : condition || "";
}

/** Absolute photo URL Google can fetch, or "" when the product has no photo yet. */
export function imageUrl(item) {
  if (item.localImage) return SITE + item.localImage;
  if (item.image?.startsWith("/")) return SITE + item.image;
  return item.image || "";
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
  if (/laptop|macbook|workstation/.test(n)) return "";
  return k;
}
export const nameWithKind = (item) => [item.name, productKind(item)].filter(Boolean).join(" ");

export function productTitle(item) {
  const specs = item.specs.filter((s) => !/^we confirm/i.test(s)).slice(0, 3).join(", ");
  const cond = conditionWords(item.condition);
  return [nameWithKind(item) + (specs ? `, ${specs}` : ""), cond && cond !== "New" ? cond : ""].filter(Boolean).join(" – ").slice(0, 150);
}

export function productDescription(item) {
  const cond = item.condition.startsWith("Tested")
    ? "Tested and used, graded in prestige condition. Not refurbished or upgraded; the price is based on the device's condition."
    : item.condition === "Open box" ? "Open box." : "New.";
  return [
    item.blurb,
    item.specs.length ? `Specs: ${item.specs.join(", ")}.` : "",
    cond,
    item.photoNote,
    `Sold by Toronto Gadgets, an independent reseller${brandOf(item.name) ? ` not affiliated with ${brandOf(item.name)}` : ""}. Every device is sourced locally, checked and graded before sale.`,
    "Comes with the Toronto Gadgets warranty: 15 days to return for a major issue.",
    "Free pickup in Toronto, GTA delivery or tracked shipping across Canada.",
  ].filter(Boolean).join(" ").slice(0, 5000);
}

// Fulfilment and returns, matching the cart (app/lib/shop.ts FULFILMENT) and the /returns page.
export const SHIPPING_CA = { price: "20.00", handlingDays: [0, 1], transitDays: [2, 5] };
export const RETURN_DAYS = 15;

/** schema.org Product for a product page. */
export function productJsonLd(item, category) {
  const img = imageUrl(item);
  const brand = brandOf(item.name);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    sku: item.sku,
    category,
    url: productUrl(item),
    description: productDescription(item),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    ...(img ? { image: [img] } : {}),
    offers: {
      "@type": "Offer",
      url: productUrl(item),
      priceCurrency: item.currency || "CAD",
      price: (item.price / 100).toFixed(2),
      availability: item.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: schemaCondition(item.condition),
      seller: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Toronto Gadgets" },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: SHIPPING_CA.price, currency: "CAD" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "CA" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: SHIPPING_CA.handlingDays[0], maxValue: SHIPPING_CA.handlingDays[1], unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: SHIPPING_CA.transitDays[0], maxValue: SHIPPING_CA.transitDays[1], unitCode: "DAY" },
        },
      },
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

/** Google Merchant Center RSS 2.0 feed. Products without a photo are left out (Google requires one). */
export function merchantFeed(items, catLabel = (c) => c) {
  const rows = items.filter((i) => imageUrl(i) && i.price > 0).map((i) => {
    const brand = brandOf(i.name);
    return `  <item>
    <g:id>${esc(i.sku || i.id)}</g:id>
    <title>${esc(productTitle(i))}</title>
    <description>${esc(productDescription(i))}</description>
    <link>${esc(productUrl(i))}</link>
    <g:image_link>${esc(imageUrl(i))}</g:image_link>
    <g:condition>${googleCondition(i.condition)}</g:condition>
    <g:availability>${i.stock ? "in_stock" : "out_of_stock"}</g:availability>
    <g:price>${(i.price / 100).toFixed(2)} ${i.currency || "CAD"}</g:price>
${brand ? `    <g:brand>${esc(brand)}</g:brand>\n` : ""}    <g:identifier_exists>no</g:identifier_exists>
    <g:product_type>${esc(catLabel(i.category))}</g:product_type>
    <g:shipping><g:country>CA</g:country><g:service>Standard</g:service><g:price>${SHIPPING_CA.price} CAD</g:price></g:shipping>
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
