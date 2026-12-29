// "Which one should I get?" pages (/models/compare/<slug>). The table on each page is read from the
// checked facts in model-guides.ts, so a number is only ever written once. The words here must agree
// with that file: don't add a claim (speed, battery hours, price) that isn't in it.

import { guideBySlug, type ModelGuide } from "./model-guides";

export type ModelCompare = {
  slug: string;
  title: string; // H1
  short: string; // link text
  seoTitle: string;
  description: string;
  quick: string;
  models: string[]; // slugs in model-guides.ts, column order
  labels: string[]; // short column names, same order
  pick: [string, string[]][]; // [heading, reasons]
  faq: [string, string][];
  used: { href: string; label: string };
  read?: { href: string; label: string };
};

export const MODEL_COMPARES: ModelCompare[] = [
  {
    slug: "thinkpad-t14-generations",
    title: "ThinkPad T14 Gen 2, 3, 4, 5 or 7: which one should you get?",
    short: "ThinkPad T14 generations",
    seoTitle: "ThinkPad T14 Gen 2 vs 3 vs 4 vs 5 vs 7: Which One?",
    description: "ThinkPad T14 Gen 2, Gen 3, Gen 4, Gen 5 and Gen 7 (Intel) side by side: max RAM, SSD, battery, charger and weight, and which one to pick.",
    quick: "For school, email and office work, a Gen 2 or Gen 3 does the job and takes up to 48 GB of memory. If you like to keep a laptop for years, look at the Gen 5: both memory sticks can be changed. Be careful with the Gen 4, because some of them can't take more memory at all.",
    models: ["thinkpad-t14-gen-2-intel", "thinkpad-t14-gen-3-intel", "thinkpad-t14-gen-4-intel", "thinkpad-t14-gen-5-intel", "thinkpad-t14-gen-7-intel"],
    labels: ["Gen 2", "Gen 3", "Gen 4", "Gen 5", "Gen 7"],
    pick: [
      ["Get the Gen 2 or Gen 3 if", ["You want to spend less on a laptop for school, email and office work", "One open memory slot is enough for you"]],
      ["Get the Gen 4 if", ["You find one with the memory you need already inside", "You check the label first, so you know which version it is"]],
      ["Get the Gen 5 or Gen 7 if", ["You want up to 64 GB, with memory you can change later", "You carry it every day and want one of the lightest in the T14 line"]],
    ],
    faq: [
      ["Which ThinkPad T14 can take the most RAM?", "The Gen 5 and Gen 7, up to 64 GB. The Gen 2 and Gen 3 take up to 48 GB. The Gen 4 takes 32 to 40 GB, depending on the version."],
      ["Which T14 has memory that is soldered?", "The Gen 2 and Gen 3 have part of it soldered and one open slot. Some Gen 4 laptops have all of it soldered, with no slot. The Gen 5 has two slots, and the Gen 7 has one module you can swap."],
      ["Do they all use the same charger?", "They all charge by USB-C. A 65 W charger works for every one of them."],
      ["Do they all run Windows 11?", "Yes, all five do."],
    ],
    used: { href: "/used/thinkpad-t14-toronto", label: "Used ThinkPad T14 in Toronto" },
    read: { href: "/blog/thinkpad-t14-vs-x13", label: "ThinkPad T14 or X13?" },
  },
  {
    slug: "thinkpad-t14-vs-t14s",
    title: "ThinkPad T14 or T14s: what does the “s” change?",
    short: "ThinkPad T14 vs T14s",
    seoTitle: "ThinkPad T14 vs T14s (Gen 3): What's the Difference?",
    description: "ThinkPad T14 Gen 3 vs T14s Gen 3 side by side: memory you can add, battery, weight and charger, and which one suits you.",
    quick: "The T14s is the lighter one, with a bigger battery. The T14 is the one you can add memory to. If you carry it all day, get the T14s with enough memory already inside. If it stays on a desk, get the T14.",
    models: ["thinkpad-t14-gen-3-intel", "thinkpad-t14s-gen-3-intel"],
    labels: ["T14 Gen 3", "T14s Gen 3"],
    pick: [
      ["Get the T14 if", ["You may want more memory later, up to 48 GB", "It will spend most of its time on a desk"]],
      ["Get the T14s if", ["You carry it every day and want the lighter one", "You want the bigger 57 Wh battery", "You're happy to choose the memory now, because it can't be changed"]],
    ],
    faq: [
      ["Can I add RAM to a ThinkPad T14s?", "Not on the Gen 3. All of its memory is soldered, so choose how much you need when you buy. You can still put in a bigger SSD."],
      ["How much lighter is the T14s?", "The T14s Gen 3 starts at 1.21 kg and the T14 Gen 3 at 1.36 kg, so about 150 grams."],
      ["Do they use the same charger?", "Yes. Both charge by USB-C, and a 65 W charger works for both."],
    ],
    used: { href: "/used/thinkpad-t14s-toronto", label: "Used ThinkPad T14s in Toronto" },
    read: { href: "/blog/thinkpad-t14-vs-x13", label: "ThinkPad T14 or X13?" },
  },
  {
    slug: "thinkpad-p1-generations",
    title: "ThinkPad P1 Gen 2, 3, 4 or 5: which one should you get?",
    short: "ThinkPad P1 generations",
    seoTitle: "ThinkPad P1 Gen 2 vs 3 vs 4 vs 5: Specs Compared",
    description: "ThinkPad P1 Gen 2, Gen 3, Gen 4 and Gen 5 side by side: screen size, max RAM, SSD slots, charger watts, battery and weight.",
    quick: "All four take up to 64 GB in two slots, so you can start small and add more. The Gen 2 and Gen 3 are a little lighter, with a 15.6-inch screen. The Gen 4 and Gen 5 have a 16-inch screen and a bigger battery. If you need two SSDs in a Gen 5, check its graphics card first.",
    models: ["thinkpad-p1-gen-2", "thinkpad-p1-gen-3", "thinkpad-p1-gen-4", "thinkpad-p1-gen-5"],
    labels: ["Gen 2", "Gen 3", "Gen 4", "Gen 5"],
    pick: [
      ["Get the Gen 2 or Gen 3 if", ["You want a workstation for less", "You want the lighter ones, from 1.7 kg", "You want two SSD slots, whichever graphics card it has"]],
      ["Get the Gen 4 or Gen 5 if", ["You want the 16-inch screen", "You want the bigger 90 Wh battery"]],
    ],
    faq: [
      ["How much RAM can a ThinkPad P1 take?", "Up to 64 GB on the Gen 2, 3, 4 and 5. Each has two memory slots. The Gen 2, 3 and 4 use DDR4, and the Gen 5 uses DDR5, so the sticks can't be moved from an older one to a Gen 5."],
      ["Does every ThinkPad P1 have two SSD slots?", "The Gen 2, 3 and 4 do. The Gen 5 has two with Intel, RTX A1000 or A2000 graphics, and one with GeForce or RTX A3000 and up."],
      ["Can I charge a ThinkPad P1 with USB-C?", "These four use Lenovo's slim-tip charger. It is 135 W, 170 W or 230 W depending on the graphics card, so use the same watts as the original or more."],
      ["Can a ThinkPad P1 Gen 2 or Gen 3 run Windows 11?", "Yes. They came with Windows 10, and their Intel chips meet the Windows 11 requirement."],
    ],
    used: { href: "/used/thinkpad-p1-toronto", label: "Used ThinkPad P1 in Toronto" },
    read: { href: "/blog/used-mobile-workstation-guide", label: "ThinkPad P, ZBook or Precision?" },
  },
  {
    slug: "thinkpad-p15-vs-p15s-vs-p15v",
    title: "ThinkPad P15, P15s or P15v: what’s the difference?",
    short: "ThinkPad P15 vs P15s vs P15v",
    seoTitle: "ThinkPad P15 vs P15s vs P15v: What's the Difference?",
    description: "ThinkPad P15 Gen 1, P15s Gen 2 and P15v Gen 3 side by side: max RAM, SSD slots, charger, battery and weight, and which one fits your work.",
    quick: "One letter changes a lot. The P15 is the big one: four memory slots and up to 128 GB, but it weighs 2.74 kg or more. The P15s is the slim one that's easy to carry. The P15v sits in the middle, with two memory slots and two SSD slots.",
    models: ["thinkpad-p15-gen-1", "thinkpad-p15s-gen-2", "thinkpad-p15v-gen-3-intel"],
    labels: ["P15 Gen 1", "P15s Gen 2", "P15v Gen 3"],
    pick: [
      ["Get the P15 if", ["You need a lot of memory, up to 128 GB", "It stays on a desk most of the time"]],
      ["Get the P15s if", ["You carry it with you, from 1.75 kg", "You want to charge it by USB-C"]],
      ["Get the P15v if", ["You want two SSDs and up to 64 GB", "You want something lighter than the P15"]],
    ],
    faq: [
      ["What is the max RAM on a ThinkPad P15?", "The P15 Gen 1 takes up to 128 GB across four slots. The P15v Gen 3 takes up to 64 GB, and the P15s Gen 2 up to 48 GB."],
      ["Which one is the lightest?", "The P15s Gen 2, from 1.75 kg. The P15v Gen 3 starts at 2.1 kg and the P15 Gen 1 at 2.74 kg."],
      ["Which ones have two SSD slots?", "The P15 Gen 1 and the P15v Gen 3. The P15s Gen 2 has one."],
    ],
    used: { href: "/used/thinkpad-p-series-toronto", label: "Used ThinkPad P series in Toronto" },
    read: { href: "/blog/used-mobile-workstation-guide", label: "ThinkPad P, ZBook or Precision?" },
  },
  {
    slug: "dell-precision-5570-vs-thinkpad-p1-gen-5",
    title: "Dell Precision 5570 or ThinkPad P1 Gen 5?",
    short: "Precision 5570 vs ThinkPad P1 Gen 5",
    seoTitle: "Dell Precision 5570 vs ThinkPad P1 Gen 5 Compared",
    description: "Dell Precision 5570 vs ThinkPad P1 Gen 5 side by side: screen, max RAM, SSD slots, charger and battery, and which thin workstation fits you.",
    quick: "They're close. Both are thin workstations that take up to 64 GB in two slots. The Dell charges by USB-C and always has two SSD slots. The ThinkPad has a slightly bigger 16-inch screen, but some versions have only one SSD slot.",
    models: ["dell-precision-5570", "thinkpad-p1-gen-5"],
    labels: ["Precision 5570", "ThinkPad P1 Gen 5"],
    pick: [
      ["Get the Precision 5570 if", ["You want one USB-C charger for everything", "You want two SSDs, whichever graphics card it has"]],
      ["Get the ThinkPad P1 Gen 5 if", ["You want the 16-inch screen", "You like a ThinkPad keyboard"]],
    ],
    faq: [
      ["Can I add RAM to both?", "Yes. Both have two DDR5 slots and take up to 64 GB."],
      ["Can I charge them with USB-C?", "The Precision 5570 uses USB-C, 90 W or 130 W. Use 130 W if it has an NVIDIA card. The ThinkPad P1 Gen 5 needs Lenovo's slim-tip charger."],
      ["Which one has the bigger battery?", "The ThinkPad P1 Gen 5 has 90 Wh. The Precision 5570 came with 56 Wh or 86 Wh, so check which one you're getting."],
    ],
    used: { href: "/used/workstation-laptops-toronto", label: "Used workstation laptops in Toronto" },
    read: { href: "/blog/used-mobile-workstation-guide", label: "ThinkPad P, ZBook or Precision?" },
  },
  {
    slug: "dell-latitude-5420-vs-7430",
    title: "Dell Latitude 5420 or 7430?",
    short: "Latitude 5420 vs 7430",
    seoTitle: "Dell Latitude 5420 vs 7430: Which One to Buy?",
    description: "Dell Latitude 5420 vs Latitude 7430 side by side: memory you can add, SSD, battery, charger and weight, and which one suits you.",
    quick: "The 5420 is the one you can grow: two memory slots, up to 64 GB. The 7430 is the lighter one, but its memory can't be changed, so buy it with what you need.",
    models: ["dell-latitude-5420", "dell-latitude-7430"],
    labels: ["Latitude 5420", "Latitude 7430"],
    pick: [
      ["Get the Latitude 5420 if", ["You want to add memory later", "It's for school, the office or a home desk"]],
      ["Get the Latitude 7430 if", ["You carry it every day", "Up to 32 GB, fixed, is fine for you"]],
    ],
    faq: [
      ["Can I upgrade the RAM in a Latitude 5420?", "Yes. It has two DDR4 slots and takes up to 64 GB."],
      ["Can I upgrade the RAM in a Latitude 7430?", "No. Dell says its memory is soldered and can't be upgraded. You can still change the SSD."],
      ["What charger does the Latitude 7430 use?", "USB-C. Dell shipped it with 60 W, 65 W and 90 W chargers. The 5420 came with 65 W or 90 W, also USB-C."],
    ],
    used: { href: "/used/dell-latitude-toronto", label: "Used Dell Latitude in Toronto" },
    read: { href: "/blog/dell-latitude-vs-thinkpad-vs-elitebook", label: "Latitude, ThinkPad or EliteBook?" },
  },
  {
    slug: "surface-pro-8-vs-9",
    title: "Surface Pro 8 or Surface Pro 9: is the newer one worth it?",
    short: "Surface Pro 8 vs 9",
    seoTitle: "Surface Pro 8 vs Surface Pro 9: Which Should You Buy?",
    description: "Surface Pro 8 vs Surface Pro 9 (Intel) side by side: screen, memory, SSD, battery and weight, and which one makes sense for you.",
    quick: "They're more alike than you'd think: the same 13-inch screen, the same memory choices, and an SSD that can be changed in both. If the Pro 8 costs less and has the memory you want, it's the easy pick.",
    models: ["surface-pro-8", "surface-pro-9-intel"],
    labels: ["Surface Pro 8", "Surface Pro 9 (Intel)"],
    pick: [
      ["Get the Surface Pro 8 if", ["It costs less with the same memory", "You want the slightly bigger battery"]],
      ["Get the Surface Pro 9 if", ["You want the newer one", "You found one with more memory for a similar price"]],
    ],
    faq: [
      ["Is the Surface Pro 9 screen bigger than the Pro 8?", "No. Both are 13 inches, 2880 × 1920, with touch."],
      ["Can I add RAM to a Surface Pro 8 or 9?", "No. The memory is built in, so choose 8, 16 or 32 GB when you buy. The SSD can be changed in both."],
      ["Do they charge by USB-C?", "Yes. Both take the Surface charger or a USB-C charger."],
      ["Is the keyboard included?", "It depends on the listing, so check before you pay. The weights here are for the tablet without a keyboard."],
    ],
    used: { href: "/used/surface-pro-toronto", label: "Used Surface Pro in Toronto" },
    read: { href: "/blog/used-surface-pro-buying-guide", label: "Every Surface Pro version compared" },
  },
];

export const compareBySlug = (slug: string) => MODEL_COMPARES.find((c) => c.slug === slug);
export const comparesFor = (modelSlug: string) => MODEL_COMPARES.filter((c) => c.models.includes(modelSlug));
export const compareModels = (c: ModelCompare) => c.models.map((s) => guideBySlug(s) as ModelGuide);
