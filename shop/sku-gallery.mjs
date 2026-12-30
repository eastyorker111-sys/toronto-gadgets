// Photos from the makers' own product sites (Lenovo PSREF, Dell, HP, Microsoft) of the exact model, kept in
// public/tg-gallery/<model>-<n>.webp with a transparent background. Number 1 is also the item's tg-float photo.
// New item? Add its SKU to its model, or save the photos and add a model: [how many photos, SKUs].
const MODELS = {
  "thinkpad-p73": [1, ["TG-001"]],
  "thinkpad-p53": [1, ["TG-051"]],
  "thinkpad-p1-gen-2": [5, ["TG-109"]],
  "thinkpad-p1-gen-3": [5, ["TG-037"]],
  "thinkpad-p1-gen-4": [4, ["TG-003", "TG-024"]],
  "thinkpad-p1-gen-5": [3, ["TG-011"]],
  "thinkpad-p15-gen-1": [5, ["TG-013"]],
  "thinkpad-p15s-gen-2": [5, ["TG-007"]],
  "thinkpad-p15v-gen-3": [5, ["TG-017"]],
  "thinkpad-p16-gen-1": [4, ["TG-006"]],
  "thinkpad-p16-gen-2": [4, ["TG-018"]],
  "thinkpad-t14-gen-1": [5, ["TG-041"]],
  "thinkpad-t14-gen-2": [5, ["TG-027", "TG-034", "TG-036", "TG-038", "TG-050", "TG-113"]],
  "thinkpad-t14-gen-3": [5, ["TG-035"]],
  "thinkpad-t14-gen-4": [5, ["TG-032"]],
  "thinkpad-t14-gen-5": [5, ["TG-025"]],
  "thinkpad-t14-gen-5-amd": [5, ["TG-110"]],
  "thinkpad-t14-gen-7": [5, ["TG-008", "TG-012"]],
  "thinkpad-t14s-gen-3": [5, ["TG-030"]],
  "thinkpad-x13-2-in-1-gen-5": [5, ["TG-021"]],
  "thinkpad-x13-gen-5": [5, ["TG-103", "TG-104"]],
  "thinkpad-x1-yoga-gen-6": [5, ["TG-028", "TG-040"]],
  "ideapad-gaming-3": [5, ["TG-111"]],
  "precision-5570": [5, ["TG-020", "TG-022", "TG-023"]],
  "precision-5560": [4, ["TG-033"]],
  "precision-5550": [4, ["TG-056"]],
  "precision-3580": [4, ["TG-026"]],
  "dell-pro-max-16": [5, ["TG-010"]],
  "dell-pro-16-plus": [5, ["TG-045"]],
  "latitude-7430": [2, ["TG-049"]],
  "latitude-3320": [5, ["TG-106"]],
  "latitude-7320-detachable": [1, ["TG-054"]],
  "latitude-5420": [2, ["TG-115"]],
  "precision-5820-tower": [1, ["TG-002"]],
  "zbook-fury-15-g8": [4, ["TG-004"]],
  "zbook-15-g5": [2, ["TG-029"]],
  "elitebook-830-g11": [2, ["TG-005"]],
  "elitebook-850-g6": [2, ["TG-108"]],
  "elitebook-x360-1030-g8": [2, ["TG-114"]],
  "surface-pro-9": [1, ["TG-031", "TG-042"]],
  "surface-pro-8": [2, ["TG-039", "TG-055"]],
  "surface-laptop-4-15": [1, ["TG-046", "TG-047"]],
};
// Google shows its first photo biggest, so send the largest one first when that isn't number 1.
const GOOGLE_FIRST = { "thinkpad-p16-gen-2": 2 };

const BY_SKU = new Map(Object.entries(MODELS).flatMap(([model, [count, skus]]) => skus.map((s) => [s, { model, count }])));

/** Every photo of this item's exact model, best first. Empty when we only have the one photo. */
export function galleryOf(sku) {
  const g = BY_SKU.get(sku);
  return g ? Array.from({ length: g.count }, (_, i) => `/tg-gallery/${g.model}-${i + 1}.webp`) : [];
}

/** The same photos on plain white for Google (made at build by scripts/google-images.mjs). */
export function googleGalleryOf(sku) {
  const g = BY_SKU.get(sku);
  if (!g) return [];
  const first = GOOGLE_FIRST[g.model] || 1;
  return galleryOf(sku)
    .map((src, i) => ({ src, first: i + 1 === first }))
    .sort((a, b) => Number(b.first) - Number(a.first))
    .map(({ src }) => src.replace("/tg-gallery/", "/google-img/").replace(".webp", ".jpg"));
}
