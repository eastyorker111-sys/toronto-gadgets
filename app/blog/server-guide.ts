import type { GuideView } from "./all-guides";

// Specs checked on Dell's and HPE's own pages, December 27, 2026 (linked under sources).
export const serverGuide: GuideView = {
  slug: "dell-vs-hpe-servers",
  href: "/blog/dell-vs-hpe-servers",
  title: "Dell or HPE server? How to pick the right one",
  seoTitle: "Dell vs HPE Servers: PowerEdge R760 vs DL380 Compared",
  description: "Dell PowerEdge or HPE ProLiant? See the R760 and DL380 Gen11 side by side: memory, drives, remote control licences and warranty, plus what to ask before you buy.",
  kicker: "For business",
  dek: "On paper they're nearly twins. Here's what's really different, and what to ask before you spend the money.",
  quick: "If your team already runs one brand, stay with it. Your tools, spare parts and know-how carry over. Starting fresh? The Dell PowerEdge R760 and HPE ProLiant DL380 Gen11 match on size, processors, memory and slots, so ask for both quotes with the same parts, the same remote control licence and the same support, then compare the totals.",
  cut: "server", cutAlt: "", date: "2026-02-10", updated: "2026-12-27", readTime: "4 min read", audience: "business",
  cta: { href: "/contact#business", label: "Get a quote for both" },
  sections: [
    { title: "Dell R760 vs HPE DL380 Gen11, side by side", blocks: [
      { p: "These are the two you'll most often see on the same shortlist. The numbers are the most each one can take. Yours depends on how it's built." },
      { table: { fit: true, head: ["", "Dell PowerEdge R760", "HPE ProLiant DL380 Gen11"], rows: [
        ["Height in the rack", "2U", "2U"],
        ["Processors", "Up to two Intel Xeon Scalable, 4th or 5th Gen", "Up to two Intel Xeon Scalable, 4th or 5th Gen"],
        ["Memory slots", "32 (DDR5)", "32 (DDR5), or 16 with the 24-drive front"],
        ["Most memory", "8 TB", "8 TB"],
        ["Front drives", "Up to 12 large (3.5\") or 24 small (2.5\")", "Up to 12 large (3.5\") or 24 small (2.5\")"],
        ["Expansion slots", "Up to 8", "Up to 8"],
        ["Power supplies", "700 W to 3200 W", "800 W to 2200 W"],
        ["Remote control", "iDRAC9", "iLO 6"],
      ] } },
      { tip: "Look at the memory row again. If you want lots of small drives and lots of memory in one HPE server, check the exact chassis first." },
    ] },
    { title: "The part people miss: remote control licences", blocks: [
      { p: "Both servers have a small built-in computer that lets your IT person check on the server from somewhere else. Dell calls it iDRAC. HPE calls it iLO. The basic version comes with the server, and the fuller version is a paid licence." },
      { list: [
        "Dell: seeing and using the server's screen from another place (the virtual console) comes with the iDRAC Enterprise or Datacenter licence.",
        "HPE: iLO Standard comes with the server. iLO Advanced is an extra licence that opens all the features.",
        "On any quote, look for the licence name. If it isn't written down, ask.",
      ] },
    ] },
    { title: "Looking at an older one to save money?", blocks: [
      { p: "Match the same age with the same age, or the comparison isn't fair. These two are a pair:" },
      { table: { fit: true, head: ["", "Dell PowerEdge R740", "HPE ProLiant DL380 Gen10"], rows: [
        ["Processors", "Intel Xeon Scalable, 2nd Gen", "Intel Xeon Scalable, 1st or 2nd Gen"],
        ["Memory slots", "24 (DDR4)", "24 (DDR4)"],
        ["Remote control", "iDRAC9", "iLO 5"],
      ] } },
      { p: "With a used server, also ask which licence is on it, whether the drives and rails are included, and whether the maker still offers support for it." },
    ] },
    { title: "So which one is right for you?", blocks: [
      { list: [
        "You already run Dell: go Dell. You already run HPE: go HPE. One set of tools is easier on your team.",
        "Your software maker has a list of approved servers: follow that list first.",
        "You're starting fresh: get both quotes and let the full price and the support decide.",
        "You're a small office with a few shared files: you may not need a server this big. Tell us what you do and we'll say so.",
      ] },
    ] },
    { title: "What to send us for a quote", blocks: [
      { p: "Don't worry if you can't fill in all of it. Tell us what you know and we'll ask about the rest." },
      { list: [
        "What the server will do, and how many people use it",
        "How much storage you need now, and in a few years",
        "What you run today: brand, model and rack",
        "How fast you'd need someone on site if it stops",
        "Where it's going",
      ], ordered: true },
      { p: "[Send us your list](/contact#business) and we'll quote both brands on the same parts. Nothing is ordered until you say yes." },
    ] },
  ],
  faq: [
    ["Is Dell or HPE better for servers?", "Neither one wins every time. The R760 and DL380 Gen11 take the same processors and the same most memory. What your team already uses, the licence, the support and the final price matter more than the badge."],
    ["Is the Dell R760 the same as the HPE DL380 Gen11?", "They're direct rivals: both are 2U servers with up to two 4th or 5th Gen Intel Xeon Scalable processors and up to 8 TB of memory. The parts and the remote control tools are different, so check that a part is made for your exact server."],
    ["What is the difference between iDRAC and iLO?", "They do the same job. iDRAC is Dell's tool for checking and controlling a server from somewhere else, and iLO is HPE's. Both have a basic version and paid licences that add more."],
    ["Can you quote both brands?", "Yes. Send us what the server needs to do and we'll quote Dell and HPE on the same parts, so you can compare them fairly. We're an independent seller in Toronto."],
  ],
  sources: [
    { label: "Dell PowerEdge R760", url: "https://www.dell.com/en-uk/shop/ipovw/poweredge-r760" },
    { label: "HPE ProLiant DL380 Gen11 QuickSpecs", url: "https://www.hpe.com/us/en/collaterals/collateral.a50004307enw.html" },
    { label: "Dell iDRAC9 support and licences", url: "https://www.dell.com/support/kbdoc/en-us/000178016" },
    { label: "HPE iLO QuickSpecs", url: "https://www.hpe.com/us/en/collaterals/collateral.c04154343.html" },
    { label: "Dell PowerEdge R740", url: "https://www.dell.com/en-in/shop/ipovw/poweredge-r740" },
    { label: "HPE ProLiant DL380 Gen10 QuickSpecs", url: "https://www.hpe.com/uk/en/collaterals/collateral.a00008180enw.html" },
  ],
};
