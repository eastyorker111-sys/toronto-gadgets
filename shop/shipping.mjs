// Shipping: Canada Post only, always tracked. One source for the cart, the Worker (what Square charges),
// product pages, Google and Meta feeds.
// Prices (before HST) come from Canada Post's own Find a Rate quotes from Toronto (M4C), 2026-12-19,
// Regular Parcel retail incl. fuel surcharge, + $2 Signature on computers:
//   1 kg 25x20x10 cm (accessory): Toronto 16.36, Ottawa 21.65, Montreal 20.69, Vancouver 28.81, St. John's 28.96, Iqaluit 28.21
//   4 kg 45x35x12 cm (laptop box): Toronto 17.70, Ottawa 24.26, Montreal 23.72, Vancouver 32.25, St. John's 32.42, Iqaluit 55.15
//   12 kg 75x55x25 cm (desktop box): Toronto 40.12, Montreal 57.17, Vancouver 70.37, St. John's 86.03, Iqaluit 176.06
// Solutions for Small Business (free) prices are lower again, which leaves room for the box and padding.
export const CARRIER = 'Canada Post, tracked';
export const ZONES = {
  near: { label: 'Ontario & Quebec', provinces: ['ON', 'QC'] },
  far: { label: 'Other provinces', provinces: ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'PE', 'SK'] },
  north: { label: 'Yukon, NWT & Nunavut', provinces: ['YT', 'NT', 'NU'] },
};
export const CLASSES = {
  small: { label: 'Accessories, audio & small items', rates: { near: 2000, far: 3000, north: 3500 } },
  computer: { label: 'Laptops, tablets & phones (signature on delivery)', rates: { near: 2500, far: 3500, north: 6000 } },
  desktop: { label: 'Desktops & all-in-ones (signature on delivery)', rates: { near: 6000, far: 9000, north: 18000 } },
};
// Square category names (and the site's labels for them).
const COMPUTER = ['Business laptops', 'Laptops', 'Workstations', 'Mobile workstations', '2-in-1 & tablets', 'Phones'];
const DESKTOP = ['Desktops'];
export const shipClass = (category) => (DESKTOP.includes(category) ? 'desktop' : COMPUTER.includes(category) ? 'computer' : 'small');
export const zoneOf = (province) => Object.keys(ZONES).find((z) => ZONES[z].provinces.includes(province)) || 'near';
export const TRANSIT = { near: [1, 3], far: [3, 7], north: [5, 10] };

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
