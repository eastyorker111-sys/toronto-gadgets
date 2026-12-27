// Buyer guides for people shopping in Toronto (Dec 2026). Written in the Toronto Gadgets voice:
// plain, honest, value-led. Each guide links to matching products in the shop.
// Wording rules: independent reseller, never "authorized/official/refurbished"; stock is sourced
// locally, checked and graded. Facts that can change (models, support dates) link to the source.
import type { ShopItem } from "../lib/shop";

export type Block =
  | { p: string }
  | { list: string[]; ordered?: boolean }
  | { table: { head: string[]; rows: string[][]; fit?: boolean } }
  | { tip: string };

export type BuyerGuide = {
  slug: string;
  title: string; // H1 and headline
  seoTitle: string; // <title>, about 60 characters
  description: string; // meta description, about 150 characters
  kicker: string;
  dek: string;
  quick: string; // short answer at the top (good for search snippets)
  cut: string; // floating product cut-out in public/tg-cut
  cutAlt: string;
  date: string;
  updated?: string;
  readTime: string;
  sections: { title: string; blocks: Block[] }[];
  shop: { title: string; href: string; match: (p: ShopItem) => boolean };
  faq: [string, string][];
  sources?: { label: string; url: string }[];
};

const tested = (p: ShopItem) => p.condition.startsWith("Tested");
const named = (re: RegExp) => (p: ShopItem) => re.test(p.name);

export const PUBLISHED = "2026-12-19";

export const buyerGuides: BuyerGuide[] = [
  {
    slug: "buy-used-business-laptop-toronto",
    title: "How to buy a used business laptop in Toronto",
    seoTitle: "Buying a Used Business Laptop in Toronto: 8 Checks",
    description:
      "Thinking of a used ThinkPad, Latitude or EliteBook? The 8 checks to do before you pay, what specs are enough, and where to buy safely in Toronto.",
    kicker: "Buying guide",
    dek: "Business laptops are built to last. Here is how to pick a good one, and what to check before you pay.",
    quick:
      "Buy a business model (ThinkPad, Latitude, EliteBook, Surface) from 2020 or newer, with 16 GB of RAM and an SSD. Before paying, check battery health, the screen, the keyboard, every port, and that it runs Windows 11 with no company lock. A seller who tests, grades and gives a warranty saves you most of that work.",
    cut: "lat",
    cutAlt: "Business laptop",
    date: PUBLISHED,
    readTime: "5 min read",
    sections: [
      {
        title: "Why a used business laptop is good value",
        blocks: [
          { p: "Companies replace laptops on a schedule, often every three to four years, whether the machines are worn out or not. That is why so many ThinkPads, Latitudes and EliteBooks reach the second-hand market in good shape." },
          { p: "These models were made for daily office use. They have sturdy keyboards, solid hinges, plenty of ports and parts that are easy to find. A three-year-old business laptop often feels better to use than a new budget laptop at the same price." },
        ],
      },
      {
        title: "The 8 checks to do before you pay",
        blocks: [
          {
            ordered: true,
            list: [
              "Battery health. Ask for the battery report or the health percentage. Above 80% is good for a used laptop.",
              "Screen. Look at a white page and a black page for dead pixels, bright spots and pressure marks.",
              "Keyboard and trackpad. Type every key once and try clicking in each corner of the trackpad.",
              "Ports and charging. Plug the charger into each USB-C port and try a USB stick in each USB-A port.",
              "Wi-Fi, Bluetooth, camera and speakers. A quick video call tests most of them at once.",
              "Windows 11 and activation. Open Settings, then System, then About. It should show Windows 11 and say it is activated.",
              "No company lock. The laptop must start without asking for a company login, a BIOS password or a management sign-in.",
              "Proof of where it came from. Ask for the serial number and a receipt. Honest sellers do not mind.",
            ],
          },
          { tip: "Every laptop in our shop is tested, reset and graded before it is listed, and every order comes with a receipt. Want photos of the actual unit? Email us and we will send them." },
        ],
      },
      {
        title: "How much laptop do you need?",
        blocks: [
          {
            table: {
              head: ["You mostly do", "Look for", "Good examples"],
              rows: [
                ["School, email, browsing, Office", "Core i5 (10th gen or newer), 16 GB RAM, 256 GB SSD", "ThinkPad T14 Gen 1 to 3, Surface Laptop 3 or 4"],
                ["Many tabs, Teams calls, big spreadsheets", "Core i5 or i7 (12th gen or newer), 16 to 32 GB RAM", "ThinkPad T14 Gen 4 or 5, X13 Gen 5"],
                ["CAD, 3D, video, engineering software", "A mobile workstation with a pro graphics card and 32 GB RAM", "ThinkPad P series, HP ZBook, Dell Precision"],
              ],
            },
          },
          { p: "Memory matters more than processor speed for most people. 16 GB is the comfortable minimum in 2026. Check whether the memory can be upgraded later, because on many thin laptops it cannot." },
        ],
      },
      {
        title: "Marketplace, store or online shop?",
        blocks: [
          { p: "Facebook Marketplace and Kijiji can have low prices, but you meet a stranger, test in a few minutes and have no warranty if the battery dies a week later. A stolen laptop can also be locked by its owner's company." },
          { p: "A shop that tests and grades each laptop costs a little more, but you know the condition before you buy, you get a receipt and you can return it if something major is wrong. At Toronto Gadgets every item has a 15-day warranty, and you can pay online and pick up free in Toronto or get it shipped with Canada Post tracking." },
        ],
      },
    ],
    shop: { title: "Tested laptops in stock", href: "/shop?dept=computers", match: (p) => tested(p) && /Business laptops|2-in-1/.test(p.category) },
    faq: [
      ["Is a used ThinkPad worth buying?", "Yes, if it is a model from 2020 or newer, passes a full test and has a healthy battery. ThinkPads are built for office use and parts are easy to find."],
      ["Do used laptops come with a warranty?", "Not from private sellers. Every item from Toronto Gadgets comes with a 15-day warranty against major issues."],
      ["Can I see the laptop before I buy?", "You can ask for real photos of the exact unit by email, and pickup in Toronto is free."],
    ],
  },
  {
    slug: "thinkpad-t14-vs-x13",
    title: "ThinkPad T14 vs X13: which one should you buy?",
    seoTitle: "ThinkPad T14 vs X13: Which Should You Buy? (2026)",
    description:
      "ThinkPad T14 or X13? Size, weight, ports, upgradeable memory and which generation to buy used, explained simply, with tested units in Toronto.",
    kicker: "Compare",
    dek: "Two of the most popular business laptops. One is lighter, the other is easier to live with at a desk.",
    quick:
      "Pick the X13 if you carry your laptop every day: it is smaller and about 200 g lighter. Pick the T14 if it mostly sits on a desk: you get a bigger 14-inch screen, an Ethernet port and, on Gen 5, memory you can upgrade.",
    cut: "p53",
    cutAlt: "Lenovo ThinkPad",
    date: PUBLISHED,
    readTime: "4 min read",
    sections: [
      {
        title: "Side by side (Gen 5, 2024 models)",
        blocks: [
          {
            table: {
              head: ["", "ThinkPad X13 Gen 5", "ThinkPad T14 Gen 5"],
              rows: [
                ["Screen", "13.3 inch, 16:10", "14 inch, 16:10"],
                ["Weight (from)", "About 1.12 kg", "About 1.31 kg"],
                ["Memory", "Soldered, choose it at purchase", "Upgradeable slots"],
                ["Ethernet port", "No", "Yes"],
                ["Other ports", "2 × Thunderbolt 4, 2 × USB-A, HDMI", "2 × Thunderbolt 4, 2 × USB-A, HDMI"],
              ],
            },
          },
          { p: "Both have the same famous ThinkPad keyboard, a fingerprint reader and a webcam privacy shutter. Exact specs depend on the configuration, so always check the listing." },
        ],
      },
      {
        title: "Choose the X13 if…",
        blocks: [
          { list: ["You commute on the TTC or GO and carry it all day", "You work from cafés, classrooms or client offices", "You never plan to open the laptop to upgrade it"] },
          { p: "Because the memory is soldered, buy the X13 with the RAM you will need for its whole life. 16 GB is fine for most people; 32 GB if you keep many apps open." },
        ],
      },
      {
        title: "Choose the T14 if…",
        blocks: [
          { list: ["It lives on a desk with a monitor or dock", "You want a slightly bigger screen and keyboard", "You need wired internet without an adapter", "You may add memory later"] },
          { tip: "Watch out for the T14s. The “s” is a thinner model with soldered memory and no Ethernet port. It is a great laptop, just closer to the X13 than to the T14." },
        ],
      },
      {
        title: "Which generation to buy used",
        blocks: [
          {
            table: {
              head: ["T14 generation", "Year", "Processor", "Good for"],
              rows: [
                ["Gen 1", "2020", "Intel 10th gen / AMD Ryzen 4000", "Lowest price, light use"],
                ["Gen 2", "2021", "Intel 11th gen / AMD Ryzen 5000", "Best value for school and office"],
                ["Gen 3", "2022", "Intel 12th gen / AMD Ryzen 6000", "Faster, still good value"],
                ["Gen 4", "2023", "Intel 13th gen / AMD Ryzen 7000", "Heavy multitasking"],
                ["Gen 5", "2024", "Intel Core Ultra / AMD Ryzen 8000", "Newest design, upgradeable memory"],
              ],
            },
          },
          { p: "All of these run Windows 11. For most buyers, Gen 2 and Gen 3 are the sweet spot between price and speed." },
        ],
      },
    ],
    shop: { title: "ThinkPad T14 and X13 in stock", href: "/shop?dept=computers", match: named(/ThinkPad (T14|X13)/) },
    faq: [
      ["Is the ThinkPad X13 too small?", "It has a 13.3-inch 16:10 screen, which is roomy for its size. If you use it all day without a monitor, the 14-inch T14 is easier on the eyes."],
      ["Can I upgrade the RAM in a ThinkPad X13?", "No. The X13 Gen 5 memory is soldered, so buy the amount you need. The T14 Gen 5 has upgradeable memory slots."],
      ["Which is better for students?", "The X13 if you carry it to class every day, the T14 if you want the bigger screen and a lower price on older generations."],
    ],
    sources: [
      { label: "Lenovo PSREF: ThinkPad X13 Gen 5 specifications", url: "https://psref.lenovo.com/Product/ThinkPad_X13_Gen_5" },
      { label: "Lenovo PSREF: ThinkPad T14 Gen 5 AMD specifications", url: "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_T14_Gen_5_AMD/ThinkPad_T14_Gen_5_AMD_Spec.pdf" },
    ],
  },
  {
    slug: "tested-and-used-grades-explained",
    title: "Tested & used: what Excellent, Good and Fair mean",
    seoTitle: "Used Laptop Condition Grades Explained | Toronto Gadgets",
    description:
      "What our Tested & used grades mean: Excellent, Good and Fair, plus New and Open box. Every grade passes the same tests and has a 15-day warranty.",
    kicker: "How we grade",
    dek: "The grade is about looks. Every grade passes the same tests and gets the same warranty.",
    quick:
      "Excellent looks close to new. Good has light marks you notice up close. Fair has clear signs of use and the lowest price. All three are fully tested, cleaned and reset, and all come with our 15-day warranty.",
    cut: "mbp",
    cutAlt: "Laptop",
    date: PUBLISHED,
    readTime: "3 min read",
    sections: [
      {
        title: "The three grades",
        blocks: [
          {
            table: {
              head: ["Grade", "What it looks like", "Who it suits"],
              rows: [
                ["Excellent", "Very light or no signs of use. Hard to spot marks at arm's length. Screen clean.", "Gifts, and anyone who wants it to look new"],
                ["Good", "Light scratches or scuffs you can see up close. Nothing that affects use.", "Most buyers: the best mix of price and looks"],
                ["Fair", "Clear marks, scuffs or small dents. May show a faint mark on screen or more battery wear. Works fully.", "Students and second laptops on a budget"],
              ],
            },
          },
          { p: "Every listing also says what is included, for example a charger or a keyboard cover. If it is not listed, it is not in the box." },
        ],
      },
      {
        title: "What every device passes, whatever the grade",
        blocks: [
          { list: ["Powers on and starts up", "Screen and touch", "Keyboard and trackpad", "Battery health", "Ports and charging", "Wi-Fi and Bluetooth", "Speakers and microphone", "Cleaned and reset to factory settings"] },
          { p: "If a device fails a test, it does not go on sale." },
        ],
      },
      {
        title: "New and Open box",
        blocks: [
          { list: ["New: never used, sold sealed or unused.", "Open box: the box has been opened, the item is unused."] },
        ],
      },
      {
        title: "What “tested & used” means",
        blocks: [
          { p: "Our devices are sourced locally, fully tested and graded, then sold with the condition written on every listing. The specs on the listing are exactly what you get. Prices follow the condition, so a Fair laptop costs less than the same model in Excellent." },
          { tip: "Want to see the exact unit? Email info@torontogadgets.com and we will send real photos before you buy." },
        ],
      },
    ],
    shop: { title: "Tested & used, in stock now", href: "/shop", match: tested },
    faq: [
      ["Is a Fair grade laptop worth it?", "Yes, if looks matter less than price. Fair devices pass the same tests as Excellent ones and have the same 15-day warranty."],
      ["What does tested & used mean?", "Every used device is fully tested and given a grade: A Excellent, B Good or C Fair. Each listing states its real condition and exact specs."],
      ["What does the warranty cover?", "Major defects reported within 15 days, like a device that won't turn on or charge, or a screen, keyboard or port that stops working. It does not cover damage after purchase, such as a broken screen or water damage, cosmetic wear shown in the grade, normal battery aging, software problems or a change of mind."],
    ],
  },
  {
    slug: "used-surface-pro-buying-guide",
    title: "Surface Pro versions compared: which used one should you buy?",
    seoTitle: "Surface Pro Versions Compared: Which Used One to Buy",
    description:
      "Every Surface Pro from the 5th Gen to the 11th Edition compared: year, screen, ports, Windows 11 and keyboards, and which used one to buy in Canada.",
    kicker: "Buying guide",
    dek: "A tablet and a laptop in one. The model you pick changes the ports, the keyboard and how long it stays up to date.",
    quick:
      "For most people, the Surface Pro 8 or 9 is the best used buy: bigger 13-inch 120 Hz screen, two USB-C Thunderbolt 4 ports and full Windows 11 support. The Pro 6 is the budget pick. The 5th Gen is the cheapest, but its processor is not on Microsoft's Windows 11 list.",
    cut: "spro",
    cutAlt: "Microsoft Surface Pro",
    date: PUBLISHED,
    updated: "2026-12-27",
    readTime: "4 min read",
    sections: [
      {
        title: "Every Surface Pro version, side by side",
        blocks: [
          {
            table: {
              head: ["Model", "Year", "Processor", "Screen", "Ports", "Windows 11"],
              rows: [
                ["Surface Pro (5th Gen)", "2017", "Intel 7th gen", "12.3 inch", "USB-A, Mini DisplayPort", "Not on the supported list"],
                ["Surface Pro 6", "2018", "Intel 8th gen (quad-core)", "12.3 inch", "USB-A, Mini DisplayPort", "Yes"],
                ["Surface Pro 7", "2019", "Intel 10th gen", "12.3 inch", "USB-C, USB-A", "Yes"],
                ["Surface Pro 7+", "2021", "Intel 11th gen", "12.3 inch", "USB-C, USB-A", "Yes"],
                ["Surface Pro 8", "2021", "Intel 11th gen", "13 inch, up to 120 Hz", "2 × USB-C Thunderbolt 4", "Yes"],
                ["Surface Pro 9", "2022", "Intel 12th gen", "13 inch, up to 120 Hz", "2 × USB-C Thunderbolt 4", "Yes"],
                ["Surface Pro 11th Edition", "2024", "Snapdragon X, or Intel Core Ultra", "13 inch", "2 × USB-C (USB4)", "Yes"],
              ],
            },
          },
          { p: "All of them also have the Surface Connect charging port. The Pro 8 and Pro 9 can charge over USB-C as well, which makes chargers easier to find." },
        ],
      },
      {
        title: "How to tell which Surface Pro you're looking at",
        blocks: [
          { list: ["Open Settings, System, About. The model name is on the first line.", "No USB-C port at all? It's a 5th Gen, a Pro 6 or older.", "One USB-C and one regular USB port? It's a Pro 7 or 7+.", "Two USB-C ports and no regular USB? It's a Pro 8 or newer.", "The Pro 9 also came in a 5G version with a different (ARM) processor. Some older Windows programs don't run on it, so ask which one it is."] },
          { p: "Buying from an ad? Ask for a photo of the About screen. It takes the seller ten seconds and saves you a trip." },
        ],
      },
      {
        title: "Keyboards and pens are not all the same",
        blocks: [
          { list: ["Pro 5th Gen, 6, 7 and 7+ use the classic Surface Pro Type Cover.", "Pro 8 and Pro 9 use the newer Signature Keyboard, which has a slot to store and charge the Slim Pen 2.", "A Pro 6 keyboard does not fit a Pro 8 or Pro 9, so check the listing says “with keyboard” if you need one."] },
        ],
      },
      {
        title: "Which one should you buy?",
        blocks: [
          { list: ["Budget, school and notes: Surface Pro 6.", "Best all-rounder: Surface Pro 8. The removable SSD and 120 Hz screen still feel modern.", "Newest and fastest: Surface Pro 9.", "Lowest price, light use: Surface Pro 5th Gen. Ask us which Windows version it has before you buy."] },
          { tip: "Check battery health on any used tablet. Surface batteries are hard to replace, so a healthy battery matters more than on a laptop." },
        ],
      },
    ],
    shop: { title: "Surface Pro in stock", href: "/shop?dept=computers", match: named(/Surface Pro|Surface Power/) },
    faq: [
      ["Does the Surface Pro 6 run Windows 11?", "Yes. Its 8th gen Intel processor is on Microsoft's supported list."],
      ["Does the Surface Pro 5th Gen run Windows 11?", "Its 7th gen Intel processor is not on Microsoft's supported list, so it is best for light use. Ask us what each unit ships with."],
      ["Do Surface Pro 8 keyboards fit the Pro 9?", "Yes. The Pro 8 and Pro 9 use the same Signature Keyboard. Older Type Covers do not fit them."],
    ],
    sources: [
      { label: "Microsoft: Surface Pro 7+ features and specs", url: "https://support.microsoft.com/en-us/surface/models/surface-pro-7-features-and-specs" },
      { label: "Microsoft: Surface Pro (11th Edition) features", url: "https://support.microsoft.com/en-us/surface/models/surface-pro-11th-edition-features" },
      { label: "Microsoft: Surface Pro 8 features and specs", url: "https://support.microsoft.com/en-us/surface/models/surface-pro-8-features-and-specs" },
      { label: "Microsoft: Windows 11 supported Intel processors", url: "https://learn.microsoft.com/en-us/windows-hardware/design/minimum/supported/windows-11-supported-intel-processors" },
    ],
  },
  {
    slug: "will-a-used-laptop-run-windows-11",
    title: "Will a used laptop run Windows 11? Check before you buy",
    seoTitle: "Will a Used Laptop Run Windows 11? A 2-Minute Check",
    description:
      "Windows 10 support has ended. How to check if a used laptop supports Windows 11 in two minutes, and which popular models are safe buys.",
    kicker: "Before you buy",
    dek: "Windows 10 no longer gets regular security updates. Here is a two-minute check so you don't buy a laptop that is stuck on it.",
    quick:
      "Most laptops with an Intel 8th gen or AMD Ryzen 2000 processor or newer, TPM 2.0 and Secure Boot support Windows 11. On the laptop, open Settings, then System, then About: it should say Windows 11. If it says Windows 10, run Microsoft's PC Health Check before you pay.",
    cut: "lat",
    cutAlt: "Laptop",
    date: PUBLISHED,
    readTime: "3 min read",
    sections: [
      {
        title: "Why it matters",
        blocks: [
          { p: "Microsoft ended regular Windows 10 support on October 14, 2025. A laptop stuck on Windows 10 stops getting free security fixes, and new apps will slowly stop supporting it. Many older laptops sold second-hand cannot officially move to Windows 11." },
        ],
      },
      {
        title: "The two-minute check",
        blocks: [
          {
            ordered: true,
            list: [
              "Open Settings, then System, then About. Look at the edition: it should say Windows 11.",
              "In the same screen, note the processor. Intel Core 8th gen (for example i5-8350U) or newer, or AMD Ryzen 2000 or newer, is usually fine.",
              "Open Settings, then Windows Update. It should be up to date with no warnings.",
              "Still unsure? Install Microsoft's free PC Health Check app. It tells you yes or no.",
            ],
          },
        ],
      },
      {
        title: "Popular used models",
        blocks: [
          {
            table: {
              head: ["Model", "Windows 11"],
              rows: [
                ["ThinkPad T14 (all generations)", "Yes"],
                ["ThinkPad X13 Gen 5, X1 Yoga Gen 6", "Yes"],
                ["Surface Pro 6, 8 and 9", "Yes"],
                ["Surface Laptop 3 and 4", "Yes"],
                ["HP ZBook 15 G5 (8th gen)", "Yes"],
                ["Surface Pro (5th Gen, 7th gen Intel)", "Not on the supported list"],
              ],
            },
          },
          { tip: "Every laptop we sell is reset and checked for Windows activation. If you are not sure about a model, email us the link and we will tell you." },
        ],
      },
    ],
    shop: { title: "Windows 11 laptops in stock", href: "/shop?dept=computers", match: (p) => tested(p) && /Business laptops|2-in-1/.test(p.category) && !/Surface Pro \(5th|MacBook/.test(p.name) },
    faq: [
      ["Can I still use Windows 10?", "It still works, but regular free security updates ended on October 14, 2025. For banking and school, a Windows 11 laptop is the safer choice."],
      ["How do I know if a laptop supports Windows 11?", "Check the processor (Intel 8th gen or AMD Ryzen 2000 or newer), or run Microsoft's free PC Health Check app."],
    ],
    sources: [
      { label: "Microsoft: Windows 10 support has ended", url: "https://support.microsoft.com/kb/5056949" },
      { label: "Microsoft: Windows 11 system requirements", url: "https://www.microsoft.com/en-ca/windows/windows-11-specifications" },
    ],
  },
  {
    slug: "used-mobile-workstation-guide",
    title: "Used mobile workstations: ThinkPad P, ZBook or Precision?",
    seoTitle: "Used Mobile Workstation Guide: ThinkPad P vs ZBook vs Precision",
    description:
      "For CAD, engineering and video students and pros: how to choose a used ThinkPad P, HP ZBook or Dell Precision, and what specs you really need.",
    kicker: "For creators & engineers",
    dek: "Workstation laptops run heavy software for a fraction of their new price. Here is how to choose one.",
    quick:
      "For 3D CAD, Revit, SolidWorks or video, get a mobile workstation with a dedicated pro graphics card and at least 32 GB of RAM. Thin models (ThinkPad P1, ZBook Power, Precision 5000) travel better; big 15 to 17-inch models (ThinkPad P53, P73, ZBook Fury) run cooler and take more memory.",
    cut: "p53",
    cutAlt: "Lenovo ThinkPad P53 workstation",
    date: PUBLISHED,
    readTime: "4 min read",
    sections: [
      {
        title: "What makes a laptop a workstation",
        blocks: [
          { list: ["A pro graphics card (NVIDIA Quadro or RTX A-series) tested with design software", "Room for 32 GB to 128 GB of memory", "Stronger cooling for long renders", "Built and tested for software like AutoCAD, Revit, SolidWorks and Adobe apps"] },
        ],
      },
      {
        title: "The three families",
        blocks: [
          {
            table: {
              head: ["Brand", "Thin and light", "Mid-size", "Big and powerful"],
              rows: [
                ["Lenovo ThinkPad P", "P1", "P15s, P15v, P16s", "P15, P16, P53, P73"],
                ["HP ZBook", "Firefly", "Power", "Fury, ZBook 15"],
                ["Dell Precision", "5000 series (5550 to 5570)", "3000 series", "7000 series"],
              ],
            },
          },
          { p: "All three are good. Pick by size and by the graphics card in the exact unit, not by brand." },
        ],
      },
      {
        title: "Match the specs to your software",
        blocks: [
          {
            table: {
              head: ["Your work", "Memory", "Graphics"],
              rows: [
                ["2D drafting, AutoCAD 2D, Office", "16 to 32 GB", "Built-in is often enough"],
                ["3D CAD, Revit, SolidWorks", "32 GB or more", "Pro card with 4 GB or more"],
                ["Video, rendering, large models", "64 GB or more", "Pro card with 6 GB or more"],
              ],
            },
          },
          { tip: "Check your software's own system requirements for the version you use. Your school or employer may list approved models." },
        ],
      },
      {
        title: "Before you buy a used workstation",
        blocks: [
          { list: ["Battery life is shorter than on office laptops. Plan to work plugged in.", "Make sure the right charger is included. Many need a 135 W to 230 W power brick.", "Weight can pass 2.5 kg on 15 to 17-inch models.", "Ask for a stress test or check fans run quietly at idle."] },
        ],
      },
    ],
    shop: { title: "Workstations in stock", href: "/shop?dept=computers", match: (p) => p.category === "Workstations" },
    faq: [
      ["Do I need a workstation for engineering school?", "For 3D CAD and simulation, a workstation runs smoother and is often on the approved list. For 2D drafting and writing, a regular business laptop with 16 to 32 GB of RAM is enough."],
      ["Is an older workstation still good?", "A 2019 to 2021 workstation with 32 GB of RAM and a pro graphics card still runs most design software well, at a much lower price than new."],
    ],
    sources: [
      { label: "Autodesk: AutoCAD system requirements (choose your version)", url: "https://www.autodesk.com/support/technical/article/caas/sfdcarticles/sfdcarticles/System-requirements-for-AutoCAD.html" },
    ],
  },
];
