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
  {
    slug: "thinkpad-x13-vs-t14-gen-5",
    title: "ThinkPad X13 or T14: which one should you get?",
    short: "ThinkPad X13 vs T14 (Gen 5)",
    seoTitle: "ThinkPad X13 vs T14 (Gen 5): Which Should You Buy?",
    description: "ThinkPad X13 Gen 5 vs T14 Gen 5 side by side: weight, screen, memory you can add, battery and charger, and which one suits you.",
    quick: "The X13 is the small, light one, but its memory can't be changed. The T14 is a bit bigger and has two memory slots, so it can grow with you. If you travel a lot, get the X13. If you want to keep it for years and add to it, get the T14.",
    models: ["thinkpad-x13-gen-5", "thinkpad-t14-gen-5-intel"],
    labels: ["X13 Gen 5", "T14 Gen 5"],
    pick: [
      ["Get the X13 if", ["You carry it every day and want the lighter one, from 1.12 kg", "A 13.3-inch screen is big enough for you", "You're happy to choose the memory now"]],
      ["Get the T14 if", ["You want to add memory later, up to 64 GB", "You want the 14-inch screen", "It will spend most of its time on a desk"]],
    ],
    faq: [
      ["Can I add RAM to a ThinkPad X13 Gen 5?", "No. Its memory is soldered, so choose 16, 32 or 64 GB when you buy. You can still put in a bigger SSD."],
      ["How much lighter is the X13?", "The X13 Gen 5 starts at 1.12 kg and the T14 Gen 5 at 1.31 kg, so about 190 grams."],
      ["Do they use the same charger?", "Yes. Both charge by USB-C, and a 65 W charger works for both."],
    ],
    used: { href: "/used/thinkpad-x13-toronto", label: "Used ThinkPad X13 in Toronto" },
    read: { href: "/blog/thinkpad-t14-vs-x13", label: "ThinkPad T14 or X13?" },
  },
  {
    slug: "thinkpad-x1-yoga-vs-t14",
    title: "ThinkPad X1 Yoga or T14?",
    short: "ThinkPad X1 Yoga vs T14",
    seoTitle: "ThinkPad X1 Yoga Gen 6 vs T14 Gen 2: Which One?",
    description: "ThinkPad X1 Yoga Gen 6 vs T14 Gen 2 side by side: touch screen, memory you can add, SSD, battery, weight and which one suits you.",
    quick: "The X1 Yoga folds into a tablet, always has a touch screen, and has the bigger battery. The T14 is a normal laptop, and you can add memory to it. Get the X1 Yoga if you want touch and a tablet, and the T14 if you want room to upgrade.",
    models: ["thinkpad-x1-yoga-gen-6", "thinkpad-t14-gen-2-intel"],
    labels: ["X1 Yoga Gen 6", "T14 Gen 2"],
    pick: [
      ["Get the X1 Yoga if", ["You want a laptop that folds into a tablet", "You want the bigger 57 Wh battery", "Up to 32 GB of memory, fixed, is fine for you"]],
      ["Get the T14 if", ["You may want more memory later, up to 48 GB", "You don't need the tablet part"]],
    ],
    faq: [
      ["Can I add RAM to an X1 Yoga Gen 6?", "No. The memory is soldered. The T14 Gen 2 has one slot that takes up to 32 GB, on top of what's built in."],
      ["Does the T14 Gen 2 have a touch screen?", "Some do. Check the listing. Every X1 Yoga Gen 6 has touch."],
      ["Can I put a bigger SSD in them?", "Yes. Both have one M.2 slot, up to 2 TB. The X1 Yoga's slot is the faster PCIe 4.0 type, and the T14's is PCIe 3.0."],
    ],
    used: { href: "/used/thinkpad-x1-yoga-toronto", label: "Used ThinkPad X1 Yoga in Toronto" },
    read: { href: "/blog/dell-latitude-vs-thinkpad-vs-elitebook", label: "Latitude, ThinkPad or EliteBook?" },
  },
  {
    slug: "dell-latitude-7430-vs-thinkpad-t14-gen-3",
    title: "Dell Latitude 7430 or ThinkPad T14 Gen 3?",
    short: "Latitude 7430 vs ThinkPad T14 Gen 3",
    seoTitle: "Dell Latitude 7430 vs ThinkPad T14 Gen 3 Compared",
    description: "Dell Latitude 7430 vs Lenovo ThinkPad T14 Gen 3 side by side: weight, memory you can add, SSD, battery and charger, and which one to buy.",
    quick: "Both are 14-inch office laptops that charge by USB-C. The Latitude is the lighter one, but its memory can't be changed. The ThinkPad has a slot, so you can add memory up to 48 GB.",
    models: ["dell-latitude-7430", "thinkpad-t14-gen-3-intel"],
    labels: ["Latitude 7430", "ThinkPad T14 Gen 3"],
    pick: [
      ["Get the Latitude 7430 if", ["You carry it every day, from 1.22 kg", "Up to 32 GB of memory, fixed, is fine for you"]],
      ["Get the ThinkPad T14 Gen 3 if", ["You may want more memory later", "You like a ThinkPad keyboard"]],
    ],
    faq: [
      ["Which one can I add memory to?", "The ThinkPad T14 Gen 3. It has one slot that takes up to 32 GB. Dell says the Latitude 7430's memory is soldered and can't be upgraded."],
      ["Which one is lighter?", "The Latitude 7430, from 1.22 kg. The T14 Gen 3 starts at 1.36 kg. The exact weight depends on the version."],
      ["Which one has the bigger battery?", "Both were sold in two sizes: 41 or 58 Wh for the Latitude, and 39.3 or 52.5 Wh for the ThinkPad. Check which one you're getting."],
    ],
    used: { href: "/used/dell-latitude-toronto", label: "Used Dell Latitude in Toronto" },
    read: { href: "/blog/dell-latitude-vs-thinkpad-vs-elitebook", label: "Latitude, ThinkPad or EliteBook?" },
  },
  {
    slug: "thinkpad-p16-vs-p1",
    title: "ThinkPad P16 or P1: which workstation should you get?",
    short: "ThinkPad P16 vs P1",
    seoTitle: "ThinkPad P16 Gen 2 vs P1 Gen 5: Which Workstation?",
    description: "ThinkPad P16 Gen 2 vs P1 Gen 5 side by side: max RAM, SSD slots, weight, battery and charger, and which one fits your work.",
    quick: "The P16 is the big one: four memory slots, up to 192 GB, and it weighs 2.95 kg or more. The P1 is more than a kilo lighter and takes up to 64 GB. If you move around with it, get the P1. If you need lots of memory, get the P16.",
    models: ["thinkpad-p16-gen-2", "thinkpad-p1-gen-5"],
    labels: ["P16 Gen 2", "P1 Gen 5"],
    pick: [
      ["Get the P16 if", ["You need more than 64 GB of memory", "You want two SSD slots, whichever graphics card it has", "It stays on a desk most of the time"]],
      ["Get the P1 if", ["You carry it with you, from 1.81 kg", "Up to 64 GB of memory is enough"]],
    ],
    faq: [
      ["What is the max RAM on a ThinkPad P16 Gen 2?", "Up to 192 GB across four slots, or 128 GB with ECC memory. The P1 Gen 5 takes up to 64 GB in two slots."],
      ["Can I charge them with USB-C?", "Both came with Lenovo's slim-tip charger: 170 W or 230 W for the P16, and 135, 170 or 230 W for the P1. Use the same watts as the original."],
      ["Do both have a 16-inch screen?", "Yes. The size difference is in the thickness and the weight."],
    ],
    used: { href: "/used/thinkpad-p-series-toronto", label: "Used ThinkPad P series in Toronto" },
    read: { href: "/blog/used-mobile-workstation-guide", label: "ThinkPad P, ZBook or Precision?" },
  },
  {
    slug: "dell-precision-3580-vs-thinkpad-p15v",
    title: "Dell Precision 3580 or ThinkPad P15v?",
    short: "Precision 3580 vs ThinkPad P15v",
    seoTitle: "Dell Precision 3580 vs ThinkPad P15v Gen 3 Compared",
    description: "Dell Precision 3580 vs ThinkPad P15v Gen 3 side by side: weight, max RAM, SSD slots, battery and charger, and which workstation fits you.",
    quick: "Both are 15.6-inch workstations with two memory slots and up to 64 GB. The Dell is lighter and charges by USB-C. The ThinkPad has two SSD slots and a bigger battery.",
    models: ["dell-precision-3580", "thinkpad-p15v-gen-3-intel"],
    labels: ["Precision 3580", "ThinkPad P15v Gen 3"],
    pick: [
      ["Get the Precision 3580 if", ["You carry it around, from 1.61 kg", "You want to charge it by USB-C"]],
      ["Get the ThinkPad P15v if", ["You want two SSDs", "You want the bigger 68 Wh battery", "You like a ThinkPad keyboard"]],
    ],
    faq: [
      ["Can I add RAM to both?", "Yes. Both have two DDR5 slots and take up to 64 GB."],
      ["Which charger does the Precision 3580 use?", "USB-C: 65 W with Intel graphics, and 100 W or 130 W with an NVIDIA card. The P15v Gen 3 uses Lenovo's 135 W slim-tip charger."],
      ["Which one is lighter?", "The Precision 3580, from 1.61 kg. The P15v Gen 3 starts at 2.1 kg."],
    ],
    used: { href: "/used/workstation-laptops-toronto", label: "Used workstation laptops in Toronto" },
    read: { href: "/blog/used-mobile-workstation-guide", label: "ThinkPad P, ZBook or Precision?" },
  },
  {
    slug: "hp-elitebook-830-vs-elite-x360-830",
    title: "HP EliteBook 830 or Elite x360 830: which one should you get?",
    short: "HP EliteBook 830 vs Elite x360 830",
    seoTitle: "HP EliteBook 830 G11 vs Elite x360 830 G10: Which One?",
    description: "HP EliteBook 830 G11 vs HP Elite x360 830 G10 side by side: folding touch screen, memory, battery, charger and weight.",
    quick: "They are the same size and almost the same weight. The x360 has a touch screen that folds all the way back, so you can use it like a tablet. The EliteBook 830 G11 is a normal laptop, one generation newer, with the bigger battery. If you won't fold it, get the 830.",
    models: ["hp-elitebook-830-g11", "hp-elite-x360-830-g10"],
    labels: ["EliteBook 830 G11", "Elite x360 830 G10"],
    pick: [
      ["Get the EliteBook 830 if", ["You want a normal laptop that opens and closes", "You want the bigger 56 Wh battery", "You want the newer one of the two"]],
      ["Get the Elite x360 if", ["You want to fold the screen back and use it like a tablet", "You like to read, sign or show things on a touch screen"]],
    ],
    faq: [
      ["Can I add memory to either one?", "No. HP soldered the memory on both, up to 32 GB. Pick the size you need when you buy."],
      ["Do they use the same charger?", "Yes. Both charge by USB-C, and a 65 W charger works for both."],
      ["Does the EliteBook 830 G11 have a touch screen?", "Some do and some don't. HP made it both ways, so check the listing or ask us."],
      ["Which one is lighter?", "They're about the same. The EliteBook 830 G11 starts at 1.29 kg and the Elite x360 830 G10 at 1.3 kg."],
    ],
    used: { href: "/used/hp-elitebook-toronto", label: "Used HP EliteBook in Toronto" },
    read: { href: "/blog/dell-latitude-vs-thinkpad-vs-elitebook", label: "Latitude, ThinkPad or EliteBook?" },
  },
  {
    slug: "hp-elitebook-830-vs-860",
    title: "HP EliteBook 830 or 860: small or big?",
    short: "HP EliteBook 830 vs 860",
    seoTitle: "HP EliteBook 830 G11 vs 860 G9: 13 or 16 Inch?",
    description: "HP EliteBook 830 G11 vs EliteBook 860 G9 side by side: 13-inch or 16-inch screen, memory you can add, battery, charger and weight.",
    quick: "The 830 is the one to carry: about half a kilo lighter, and two generations newer. The 860 has the big 16-inch screen, and it's the one you can add memory to later, up to 64 GB. If it stays on a desk most days, get the 860.",
    models: ["hp-elitebook-830-g11", "hp-elitebook-860-g9"],
    labels: ["EliteBook 830 G11", "EliteBook 860 G9"],
    pick: [
      ["Get the 830 if", ["You carry it to school, work or the coffee shop every day", "You want the newer laptop", "16 or 32 GB of memory is enough for you, because it can't be changed"]],
      ["Get the 860 if", ["You want a big screen for spreadsheets or two windows side by side", "You may want more memory later, up to 64 GB", "It will spend most of its time on a desk"]],
    ],
    faq: [
      ["Which HP EliteBook can take more RAM?", "The 860 G9. It has two slots and takes up to 64 GB. The 830 G11 has its memory soldered, up to 32 GB."],
      ["How much lighter is the 830?", "The 830 G11 starts at 1.29 kg and the 860 G9 at 1.76 kg, so about 470 grams."],
      ["What do the numbers mean?", "On these two, 830 is the 13-inch and 860 is the 16-inch. The G number is the generation, so G11 is newer than G9."],
      ["Do they use the same charger?", "Both charge by USB-C, and a 65 W charger works for both."],
    ],
    used: { href: "/used/hp-elitebook-toronto", label: "Used HP EliteBook in Toronto" },
    read: { href: "/blog/dell-latitude-vs-thinkpad-vs-elitebook", label: "Latitude, ThinkPad or EliteBook?" },
  },
  {
    slug: "imac-27-2019-vs-2020-vs-24-m1",
    title: "iMac 27-inch 2019, 2020 or the 24-inch M1: which one should you get?",
    short: "iMac 27-inch vs 24-inch M1",
    seoTitle: "iMac 27 2019 vs 2020 vs 24-inch M1: Which One?",
    description: "iMac 27-inch 5K 2019 and 2020 against the 24-inch M1: screen, max memory, storage, weight and the newest macOS each one can run.",
    quick: "For a big, sharp screen and memory you can add yourself, get a 27-inch. The 2019 is the older one, and it stops at macOS Sequoia. The 2020 goes one version further. If you want the newest macOS, get the 24-inch M1, but choose the memory carefully because it can't be changed.",
    models: ["apple-imac-27-5k-2019", "apple-imac-27-5k-2020", "apple-imac-24-m1"],
    labels: ["27-inch 2019", "27-inch 2020", "24-inch M1"],
    pick: [
      ["Get the 27-inch 2019 if", ["You want the big 5K screen and don't need the newest macOS", "You'd like to add memory later, up to 64 GB", "You check that it has an SSD, not a Fusion Drive"]],
      ["Get the 27-inch 2020 if", ["You want the big screen and one more version of macOS", "You need more than 64 GB of memory"]],
      ["Get the 24-inch M1 if", ["You want to run the newest macOS", "You want one that's light enough to move around the house", "8 or 16 GB of memory is enough for you"]],
    ],
    faq: [
      ["Can I add memory to a 27-inch iMac?", "Yes, on both the 2019 and the 2020. There's a small door at the back with four slots. The 2019 takes up to 64 GB and the 2020 up to 128 GB."],
      ["Can the 2019 iMac run macOS Tahoe or macOS 27?", "No. Apple's lists stop at macOS Sequoia for the 2019 model. The 2020 can run Tahoe but not macOS 27."],
      ["What is a Fusion Drive?", "It's a normal hard drive joined with a small SSD. A full SSD is faster. Many 2019 iMacs came with a Fusion Drive, so ask before you buy."],
      ["Is the 24-inch iMac's screen as sharp?", "It's close. The 24-inch is 4.5K and the 27-inch is 5K, so the 27-inch gives you more room to work."],
    ],
    used: { href: "/used/imac-toronto", label: "Used iMac in Toronto" },
    read: { href: "/repairs/imac-repair-toronto", label: "iMac repair in Toronto" },
  },
  {
    slug: "macbook-pro-14-2021-vs-16-intel",
    title: "MacBook Pro 14 (2021) or the 16-inch Intel: which one should you get?",
    short: "MacBook Pro 14 M1 Pro vs 16 Intel",
    seoTitle: "MacBook Pro 14 M1 Pro vs 16-inch Intel: Which One?",
    description: "MacBook Pro 14-inch 2021 with Apple's M1 Pro against the 16-inch Intel from 2019: screen, memory, battery, weight, ports and newest macOS.",
    quick: "For most people, the 14-inch from 2021. It's lighter, has Apple's own chip, and runs the newest macOS. Get the 16-inch Intel if you want the bigger screen and don't mind that it stops at macOS Tahoe.",
    models: ["apple-macbook-pro-14-2021", "apple-macbook-pro-16-2019"],
    labels: ["14-inch 2021", "16-inch Intel"],
    pick: [
      ["Get the 14-inch if", ["You want to keep it for years and get the newest macOS", "You carry it every day", "You want an HDMI port and a card slot built in"]],
      ["Get the 16-inch Intel if", ["You want the biggest screen", "You need an Intel Mac for an older program"]],
    ],
    faq: [
      ["Can I add memory to a MacBook Pro later?", "No, not on either one. The memory is built in, so choose the size you need when you buy."],
      ["Can the 16-inch Intel MacBook Pro run macOS 27?", "No. Apple's lists stop at macOS Tahoe (26) for the 2019 model. The 14-inch from 2021 is on the macOS 27 list."],
      ["Which one is lighter?", "The 14-inch. Apple says 1.6 kg, and 2.0 kg for the 16-inch Intel."],
      ["Which ports do they have?", "The 14-inch has three USB-C ports, HDMI, a card slot and MagSafe. The 16-inch Intel has four USB-C ports. Both have a headphone jack."],
    ],
    used: { href: "/used/macbook-pro-toronto", label: "Used MacBook Pro in Toronto" },
    read: { href: "/blog/macbook-not-charging-what-to-check", label: "MacBook not charging?" },
  },
];

export const compareBySlug = (slug: string) => MODEL_COMPARES.find((c) => c.slug === slug);
export const comparesFor = (modelSlug: string) => MODEL_COMPARES.filter((c) => c.models.includes(modelSlug));
export const compareModels = (c: ModelCompare) => c.models.map((s) => guideBySlug(s) as ModelGuide);
