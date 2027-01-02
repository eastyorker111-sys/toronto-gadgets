// Repair, upgrade and IT services. Used by /repairs, the home page card and the structured data.
export type Repair = { key: string; name: string; text: string; points: string[]; ask: string; page?: string };

export const REPAIRS: Repair[] = [
  {
    key: "phones", name: "Cellphone repair", ask: "phone", page: "/repairs/cell-phone-repair-toronto",
    text: "iPhone, Samsung, Google Pixel and more.",
    points: ["Cracked screens", "Batteries", "Charging ports", "Cameras & speakers"],
  },
  {
    key: "laptops", name: "Laptop repair", ask: "laptop", page: "/repairs/laptop-repair-toronto",
    text: "Dell, HP, Lenovo, Microsoft Surface and other brands.",
    points: ["Screens & hinges", "Keyboards & trackpads", "Batteries & charging", "Slow or won't start"],
  },
  {
    key: "apple", name: "Apple & Mac repair", ask: "Apple device", page: "/repairs/macbook-repair-toronto",
    text: "MacBook, iMac, Mac mini, iPhone and iPad.",
    points: ["Screens", "Batteries", "Keyboards", "macOS problems"],
  },
  {
    key: "desktops", name: "Desktop repair", ask: "desktop", page: "/repairs/computer-repair-toronto",
    text: "Business-grade Dell OptiPlex, HP EliteDesk and Lenovo ThinkCentre, workstations and home PCs.",
    points: ["No power or no picture", "Overheating & noise", "Part replacement", "Windows problems"],
  },
  {
    key: "upgrades", name: "RAM & SSD upgrades", ask: "computer upgrade", page: "/repairs/ssd-ram-upgrade-toronto",
    text: "Make the computer you already own faster.",
    points: ["More memory (RAM)", "Bigger, faster SSD", "Files moved to the new drive", "Fresh Windows setup"],
  },
  {
    key: "recovery", name: "Data recovery", ask: "data recovery", page: "/repairs/data-recovery-toronto",
    text: "Photos and files from a drive, computer or phone that stopped working.",
    points: ["Hard drives & SSDs", "Dead laptops & desktops", "USB sticks & memory cards", "Deleted files"],
  },
  {
    key: "business", name: "IT setup for business", ask: "business IT setup",
    text: "Offices, clinics, hospitals and schools, small or large.",
    points: ["New computers set up", "Storage & backup", "Network equipment", "Repairs for your team"],
  },
];

export const repairWhatsApp = (what: string) =>
  `https://api.whatsapp.com/send?phone=14372376895&text=${encodeURIComponent(`Hi Toronto Gadgets, I need help with my ${what}. Model: `)}`;

export const REPAIR_PHONE = "+14372376895";

/** Every way to ask for a price, shown as a question on the page and in its search data. */
export const QUOTE_FAQ: [string, string] = ["How do I get a repair quote?", "Pick what's easiest for you. Call or text (437) 237-6895, message us on WhatsApp, or leave your number and we'll call you. You don't need a picture, but if you have one it helps us give you a price."];

/** Tells search engines how to ask for a repair quote. */
export const quoteChannels = (url: string) => [
  { "@type": "ServiceChannel", name: "Repair quote by phone or text", servicePhone: { "@type": "ContactPoint", telephone: REPAIR_PHONE, contactType: "repair quotes", availableLanguage: ["en", "ur", "ar", "hi", "pa"] } },
  { "@type": "ServiceChannel", name: "Repair quote on WhatsApp", serviceUrl: "https://wa.me/14372376895" },
  { "@type": "ServiceChannel", name: "Ask for a call back or send a picture", serviceUrl: `${url}#ask` },
];
