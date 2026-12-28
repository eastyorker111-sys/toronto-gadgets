// Model pages (/used/<slug>): one page per model family, e.g. "Used ThinkPad T14 in Toronto".
// Built from the shop snapshot at every build, so stock and prices stay current. The list is fixed
// so the URLs never change; a family with nothing in stock still has a page with a price watch.
// Shared by the pages (app/used), the sitemap and llms.txt (scripts) and the price-watch worker.

const COMPUTERS = ["Business laptops", "Workstations", "2-in-1 & tablets", "Desktops"];
const isComputer = (i) => COMPUTERS.includes(i.category);
const named = (re) => (i) => re.test(i.name);

export const FAMILIES = [
  { slug: "thinkpad-t14-toronto", name: "ThinkPad T14", guide: "thinkpad-t14-vs-x13",
    intro: "Lenovo's 14-inch business laptop, with a comfortable keyboard and a full set of ports.",
    match: named(/ThinkPad T14 Gen/i) },
  { slug: "thinkpad-t14s-toronto", name: "ThinkPad T14s", guide: "thinkpad-t14-vs-x13",
    intro: "The slimmer, lighter version of the ThinkPad T14, with the same business keyboard.",
    match: named(/ThinkPad T14s/i) },
  { slug: "thinkpad-x13-toronto", name: "ThinkPad X13", guide: "thinkpad-t14-vs-x13",
    intro: "A small 13-inch ThinkPad that is easy to carry all day. The 2-in-1 version flips into a tablet.",
    match: named(/ThinkPad X13\b/i) },
  { slug: "thinkpad-x1-yoga-toronto", name: "ThinkPad X1 Yoga", guide: "buy-used-business-laptop-toronto",
    intro: "Lenovo's premium 14-inch 2-in-1 with a touch screen that folds all the way back.",
    match: named(/ThinkPad X1 Yoga/i) },
  { slug: "thinkpad-p1-toronto", name: "ThinkPad P1", guide: "used-mobile-workstation-guide",
    intro: "A thin mobile workstation, usually with a professional NVIDIA graphics card, for CAD, design and video.",
    match: named(/ThinkPad P1 Gen/i) },
  { slug: "thinkpad-p-series-toronto", name: "ThinkPad P series", plural: "ThinkPad P series workstations", guide: "used-mobile-workstation-guide",
    intro: "Lenovo's workstation laptops (P1, P15, P16, P53, P73 and more), built for heavy software and long hours.",
    match: named(/ThinkPad P\d/i) },
  { slug: "surface-pro-toronto", name: "Surface Pro", guide: "used-surface-pro-buying-guide",
    intro: "Microsoft's tablet that becomes a laptop with a keyboard cover. Light, with a sharp touch screen.",
    match: named(/Surface Pro\b/i) },
  { slug: "surface-laptop-toronto", name: "Surface Laptop", guide: "buy-used-business-laptop-toronto",
    intro: "Microsoft's thin laptop with a touch screen and a quiet, comfortable keyboard.",
    match: named(/Surface Laptop/i) },
  { slug: "dell-precision-toronto", name: "Dell Precision", guide: "used-mobile-workstation-guide",
    intro: "Dell's workstation line, laptops and towers, for engineering, design and data work.",
    match: named(/Dell Precision/i) },
  { slug: "dell-latitude-toronto", name: "Dell Latitude", guide: "dell-latitude-vs-thinkpad-vs-elitebook",
    intro: "Dell's business laptops: sturdy, easy to service and made for daily office work.",
    match: named(/Dell Latitude/i) },
  { slug: "hp-zbook-toronto", name: "HP ZBook", guide: "used-mobile-workstation-guide",
    intro: "HP's workstation laptops, with strong processors and professional graphics.",
    match: named(/HP ZBook/i) },
  { slug: "hp-elitebook-toronto", name: "HP EliteBook", guide: "dell-latitude-vs-thinkpad-vs-elitebook",
    intro: "HP's premium business laptops and 2-in-1s, light and well built.",
    match: named(/HP Elite(Book| x360)/i) },
  { slug: "macbook-pro-toronto", name: "MacBook Pro", guide: "buy-used-business-laptop-toronto",
    intro: "Apple's pro laptops, in Intel and Apple silicon versions.",
    match: named(/MacBook Pro/i) },
  { slug: "imac-toronto", name: "iMac", guide: "buy-used-business-laptop-toronto",
    intro: "Apple's all-in-one desktop: the screen and the computer in one piece, ready for photos, music, school and home office.",
    match: named(/iMac/i) },
  { slug: "workstation-laptops-toronto", name: "workstation laptop", plural: "workstation laptops", guide: "used-mobile-workstation-guide",
    intro: "Every mobile workstation we have: ThinkPad P, Dell Precision and HP ZBook, for CAD, 3D, video and data.",
    match: (i) => i.category === "Workstations" },
  { slug: "2-in-1-laptops-toronto", name: "2-in-1 laptop", plural: "2-in-1 laptops and tablets", guide: "used-surface-pro-buying-guide",
    intro: "Laptops with touch screens that fold or detach into a tablet: Surface Pro, ThinkPad X13 2-in-1, X1 Yoga and more.",
    match: (i) => i.category === "2-in-1 & tablets" },
  { slug: "laptops-under-700-toronto", name: "laptop under $700", plural: "laptops under $700", guide: "best-used-laptops-under-700-toronto",
    intro: "Every tested computer we have for $700 or less. Business models that still have years of use in them.",
    match: (i) => isComputer(i) && i.price <= 70000 },
  { slug: "used-thinkpad-toronto", name: "ThinkPad", plural: "ThinkPad laptops", guide: "thinkpad-t14-vs-x13",
    intro: "Every Lenovo ThinkPad we have in one place: T14, T14s, X13, X1 Yoga and the P series workstations.",
    match: named(/ThinkPad/i) },
  { slug: "used-dell-laptops-toronto", name: "Dell laptop", plural: "Dell laptops", guide: "dell-latitude-vs-thinkpad-vs-elitebook",
    intro: "Dell Latitude for the office, school and home, and Dell Precision for design and engineering.",
    match: (i) => /^Dell/i.test(i.name) && isComputer(i) && i.category !== "Desktops" },
  { slug: "used-hp-laptops-toronto", name: "HP laptop", plural: "HP laptops", guide: "dell-latitude-vs-thinkpad-vs-elitebook",
    intro: "HP EliteBook and Elite x360 for work and travel, and HP ZBook for heavy projects.",
    match: (i) => /^HP/i.test(i.name) && isComputer(i) && i.category !== "Desktops" },
];

export const familyBySlug = (slug) => FAMILIES.find((f) => f.slug === slug);
/** Title words: "Used ThinkPad T14 laptops", "Used workstation laptops". */
export function familyHeading(f) {
  if (f.plural) return `Used ${f.plural}`;
  return `Used ${f.name}`;
}
export const familyItems = (f, items) => items.filter((i) => i.stock > 0 && f.match(i));
/** The most specific model page a shop item belongs to (the first match; groups like "under $700" come last). */
const GROUPS = ["workstation-laptops-toronto", "2-in-1-laptops-toronto", "laptops-under-700-toronto", "used-thinkpad-toronto", "used-dell-laptops-toronto", "used-hp-laptops-toronto"];
export const familyOf = (item) => FAMILIES.find((f) => !GROUPS.includes(f.slug) && f.match(item));
