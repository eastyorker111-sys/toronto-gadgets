// Maker product codes for Google and Bing, keyed by SKU: mpn = the maker's part number,
// gtin = the barcode number (UPC or EAN).
// Only add a code that is confirmed for that exact product and setup. A wrong code can get a
// product refused, a missing one can't. A gtin needs two independent sources or our own box photo.
// `name` and `specs` must still match the listing, so a SKU that is reused or changed
// drops its old code by itself instead of sending a wrong one.
export const PRODUCT_CODES = {
  // Read off the laptop itself in the shop's own photos (Windows system information or BIOS).
  "TG-011": { name: "Lenovo ThinkPad P1 Gen 5", specs: ["i9-12900H", "64 GB RAM", "2 TB SSD"], mpn: "21DC002YUS" },
  "TG-017": { name: "Lenovo ThinkPad P15v Gen 3", specs: ["i7-12700H", "16 GB RAM"], mpn: "21D9S0CQ00" },
  "TG-030": { name: "Lenovo ThinkPad T14s Gen 3", specs: ["i5-1245U", "16 GB RAM"], mpn: "21BSS2P500" },
  // Model number in our listing, same setup at cdw.ca.
  "TG-012": { name: "Lenovo ThinkPad T14 Gen 7", specs: ["Core Ultra 5 325", "32 GB RAM", "512 GB SSD", "model 21WN00BWUS"], mpn: "21WN00BWUS" },
  // Model shown on the phone's own "About phone" screen.
  "TG-122": { name: "Motorola Moto G Play (2023)", specs: ["32 GB storage"], mpn: "XT2271DL" },
  // Model printed on the box, read in the shop photos.
  "TG-058": { name: "Mixie X1000 Wireless Keyboard and Mouse Combo", mpn: "X1000" },
  "TG-061": { name: "Xtrike Me GM-319 RGB Gaming Mouse, White", mpn: "GM-319" }, // computerzone.pk, elryan.com
  "TG-069": { name: "T&G TG672 Bluetooth Speaker, Red", mpn: "TG672" },
  "TG-072": { name: "Miccell VQ-SP28 LED Portable Speaker", mpn: "VQ-SP28" },
  // Same box as the maker's picture at bestbuy.ca 15757352.
  "TG-083": { name: "Insignia USB 3.0 to HDMI Adapter", mpn: "NS-PA3UHD-C" },
  // One exact model and colour, seen on the box in the shop photos.
  "TG-062": { name: "Belkin SoundForm Surround Over-Ear Headphones, White", mpn: "AUD009fqSA" }, // the light one of three colours (belkin.com)
  "TG-064": { name: "Sudio K2 Over-Ear Headphones, White", mpn: "K2WHT", gtin: "7350071384114" }, // proshop.dk, multitronic.fi, miatlantic.com
  "TG-070": { name: "Sony SRS-XB100 Bluetooth Speaker, Light Grey", mpn: "SRSXB100/H", gtin: "027242926066" }, // abt.com, target.com, datavision.com
  "TG-081": { name: "Best Buy Essentials DisplayPort to HDMI Cable, 1.8 m", mpn: "BE-PCDPHD6-C" }, // bestbuy.ca 15101685
  "TG-082": { name: "Best Buy Essentials HDMI to VGA Adapter", mpn: "BE-PAHDVG-C" }, // bestbuy.ca 15452947
  "TG-088": { name: "TP-Link Archer C20 AC750 Wi-Fi Router", mpn: "Archer C20" }, // cdw.ca; the barcode differs by version
  "TG-091": { name: "JBL Reflect Flow True Wireless Sport Earbuds, Black", mpn: "JBLREFFLOWBLKAM" }, // bestbuy.com, bhphotovideo.com
  "TG-092": { name: "Dell Pro Wireless ANC Headset WL5024", mpn: "WL5024-DDAO", gtin: "884116451891" }, // bhphotovideo.com, barcodesinc.com, cdw.ca
  "TG-093": { name: "Dell Pro Wireless Headset WL3024", mpn: "WL3024-DWW" }, // barcodesinc.com, provantage.com
};

/** True when the last digit of a UPC or EAN fits the others (catches a mistyped number). */
export function validGtin(gtin) {
  if (!/^(\d{8}|\d{12,14})$/.test(gtin || "")) return false;
  const d = [...gtin].map(Number).reverse();
  return d.reduce((sum, n, i) => sum + n * (i % 2 ? 3 : 1), 0) % 10 === 0;
}

/** { mpn, gtin } for a listing, or null when nothing is confirmed for exactly this product. */
export function codesOf(item) {
  const c = PRODUCT_CODES[item.sku];
  if (!c || c.name !== item.name || !(c.specs || []).every((s) => item.specs.includes(s))) return null;
  return { mpn: c.mpn || "", gtin: validGtin(c.gtin) ? c.gtin : "" };
}
