// Shipping: Canada Post only, always tracked. One source for the cart, the Worker (what Square charges),
// product pages, Google and Meta feeds.
// Prices (before tax) come from Canada Post's own Find a Rate quotes from Toronto (M4C), 2026-12-22,
// Regular Parcel retail incl. 30.6% fuel surcharge, before tax; Signature adds $2 on computers:
//   1 kg 25x20x10 cm (accessory): Toronto 16.21, Ottawa 21.46, Montreal 20.50, Calgary & Vancouver 28.55, St. John's 28.69, Whitehorse 26.59, Inuvik 33.53, Iqaluit 27.95
//   4 kg 45x35x12 cm (laptop box): Toronto 17.54, Ottawa 24.04, Montreal 23.51, Calgary & Vancouver 31.96, St. John's 32.13, Whitehorse 35.11, Inuvik 44.12, Iqaluit 54.64
//   12 kg 75x55x25 cm (desktop box): Toronto 39.75, Montreal 56.65, Calgary & Vancouver 69.73, St. John's 85.24, Whitehorse 69.35, Inuvik 87.25, Iqaluit 174.46
// Solutions for Small Business (free) prices are lower again, which leaves room for the box and padding.
export const CARRIER = 'Canada Post, tracked';
export const ZONES = {
  near: { label: 'Ontario & Quebec', provinces: ['ON', 'QC'] },
  far: { label: 'Other provinces', provinces: ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'PE', 'SK'] },
  north: { label: 'Yukon & NWT', provinces: ['YT', 'NT'] },
  nunavut: { label: 'Nunavut', provinces: ['NU'] },
};
export const CLASSES = {
  small: { label: 'Accessories, audio & small items', rates: { near: 2000, far: 3000, north: 3500, nunavut: 3500 } },
  computer: { label: 'Laptops, tablets & phones (signature on delivery)', rates: { near: 2500, far: 3500, north: 4500, nunavut: 6000 } },
  desktop: { label: 'Desktops & all-in-ones (signature on delivery)', rates: { near: 6000, far: 9000, north: 9000, nunavut: 18000 } },
};
// Square category names (and the site's labels for them).
const COMPUTER = ['Business laptops', 'Laptops', 'Workstations', 'Mobile workstations', '2-in-1 & tablets', 'Phones'];
const DESKTOP = ['Desktops'];
export const shipClass = (category) => (DESKTOP.includes(category) ? 'desktop' : COMPUTER.includes(category) ? 'computer' : 'small');
export const zoneOf = (province) => Object.keys(ZONES).find((z) => ZONES[z].provinces.includes(province)) || 'near';
export const TRANSIT = { near: [1, 3], far: [3, 7], north: [5, 10], nunavut: [5, 10] };

/**
 * Shipping fee in cents for a cart. Each computer or desktop ships in its own box; small items ride
 * along in it for free, otherwise they share one small box.
 * lines: [{ category, quantity }]
 */
export function shippingFee(lines, province) {
  const zone = zoneOf(province);
  let fee = 0, hasSmall = false;
  for (const l of lines) {
    const c = shipClass(l.category);
    if (c === 'small') hasSmall = true;
    else fee += CLASSES[c].rates[zone] * Math.max(1, Number(l.quantity) || 1);
  }
  if (!fee && hasSmall) fee = CLASSES.small.rates[zone];
  return fee;
}
/** Price in dollars ("25.00") for one unit of an item, by zone; for feeds. */
export const unitRate = (category, zone) => (CLASSES[shipClass(category)].rates[zone] / 100).toFixed(2);
