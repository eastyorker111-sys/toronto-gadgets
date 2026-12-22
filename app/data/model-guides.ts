// Owner pages (/models/<slug>): one page per exact model we sell, answering what owners search for
// (max RAM, SSD slots, charger, battery, Windows 11). Every fact below was read from the maker's own
// spec sheet (linked in `source`) on 2026-12-22. Don't add a model or change a fact without checking
// the maker's sheet: when a version differs (soldered vs slot), say so instead of guessing.

export type ModelGuide = {
  slug: string;
  name: string; // "ThinkPad T14 Gen 2 (Intel)"
  brand: "Lenovo" | "Dell" | "Microsoft";
  match: RegExp; // shop item names this page lists
  kind: string; // "14-inch business laptop"
  ram: string; // headline, e.g. "Up to 48 GB"
  ramNote: string;
  ramUpgradable: "yes" | "no" | "depends";
  ssd: string;
  ssdNote: string;
  charger: string;
  chargerNote: string;
  battery: string;
  batteryNote: string;
  screen: string;
  weight: string;
  win11: string;
  win11Note: string;
  source: { label: string; url: string };
  repair: string; // matching /repairs/<slug>
  family?: string; // matching /used/<slug>
  tips: [string, string][]; // extra owner questions, checked against the same sheet
};

const PSREF = (id: string) => ({ label: "Lenovo PSREF spec sheet", url: `https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/${id}/${id}_Spec.pdf` });
const USB_C_45_65 = { charger: "USB-C, 65 W", chargerNote: "Lenovo shipped 45 W and 65 W USB-C chargers. Use 65 W for full-speed charging." };
const SLIM_TIP = (w: string) => ({ charger: `Slim tip, ${w}`, chargerNote: `Lenovo's rectangular slim-tip charger. Use the same wattage or higher; a USB-C charger is not enough for this model.` });
const WIN11_OK = { win11: "Yes", win11Note: "Lenovo lists Windows 11 for this model." };

export const MODEL_GUIDES: ModelGuide[] = [
  {
    slug: "thinkpad-t14-gen-2-intel", name: "ThinkPad T14 Gen 2 (Intel)", brand: "Lenovo", match: /ThinkPad T14 Gen 2\b/i,
    kind: "14-inch business laptop",
    ram: "Up to 48 GB", ramNote: "8 GB or 16 GB is soldered to the board, plus one DDR4-3200 slot that takes up to 32 GB.", ramUpgradable: "yes",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 3.0 x4, up to 2 TB.",
    ...USB_C_45_65, battery: "50 Wh", batteryNote: "Built in. We can replace it.",
    screen: "14″ FHD or 4K, touch on some", weight: "From 1.47 kg", ...WIN11_OK,
    source: PSREF("ThinkPad_T14_Gen_2_Intel"), repair: "laptop-repair-toronto", family: "thinkpad-t14-toronto",
    tips: [["Can I add a second SSD?", "No. There is one M.2 slot, so we swap the drive for a bigger one (1 TB or 2 TB) and copy your files across."]],
  },
  {
    slug: "thinkpad-t14-gen-3-intel", name: "ThinkPad T14 Gen 3 (Intel)", brand: "Lenovo", match: /ThinkPad T14 Gen 3\b/i,
    kind: "14-inch business laptop",
    ram: "Up to 48 GB", ramNote: "8 GB or 16 GB is soldered to the board, plus one DDR4-3200 slot that takes up to 32 GB.", ramUpgradable: "yes",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 4.0 x4.",
    ...USB_C_45_65, battery: "39.3 or 52.5 Wh", batteryNote: "Built in. Two sizes were sold; we check which one yours has.",
    screen: "14″", weight: "From 1.36 kg", ...WIN11_OK,
    source: { label: "Lenovo PSREF spec sheet", url: "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_T14_Gen_3_Intel/ThinkPad_T14_Gen_3_Intel_Spec.html" },
    repair: "laptop-repair-toronto", family: "thinkpad-t14-toronto",
    tips: [["Can I add a second SSD?", "No. There is one M.2 slot. We can fit a bigger drive and move your files."]],
  },
  {
    slug: "thinkpad-t14-gen-4-intel", name: "ThinkPad T14 Gen 4 (Intel)", brand: "Lenovo", match: /ThinkPad T14 Gen 4\b/i,
    kind: "14-inch business laptop",
    ram: "32 to 40 GB, by version", ramNote: "Lenovo made three versions: DDR4 (8 GB soldered + one slot, up to 40 GB), DDR5 (16 GB soldered + one slot, up to 32 GB) and LPDDR5x (16 or 32 GB soldered, no slot). Send us a picture of the label and we'll tell you which one you have.", ramUpgradable: "depends",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 4.0 x4.",
    ...USB_C_45_65, battery: "39.3 or 52.5 Wh", batteryNote: "Built in. Two sizes were sold.",
    screen: "14″", weight: "From 1.32 kg", ...WIN11_OK,
    source: { label: "Lenovo PSREF spec sheet", url: "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_T14_Gen_4_Intel/ThinkPad_T14_Gen_4_Intel_Spec.html" },
    repair: "laptop-repair-toronto", family: "thinkpad-t14-toronto",
    tips: [["Why can't some T14 Gen 4 laptops take more RAM?", "Models with LPDDR5x memory have it all soldered to the board, with no slot. The DDR4 and DDR5 versions have one slot."]],
  },
  {
    slug: "thinkpad-t14-gen-5-intel", name: "ThinkPad T14 Gen 5 (Intel)", brand: "Lenovo", match: /ThinkPad T14 Gen 5(?! \(AMD\))/i,
    kind: "14-inch business laptop",
    ram: "Up to 64 GB", ramNote: "Two DDR5-5600 slots, nothing soldered. Easy to upgrade.", ramUpgradable: "yes",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 4.0 x4.",
    ...USB_C_45_65, battery: "39.3 or 52.5 Wh", batteryNote: "Supports Rapid Charge (80% in an hour) with the 65 W charger.",
    screen: "14″ WUXGA", weight: "From 1.31 kg", ...WIN11_OK,
    source: PSREF("ThinkPad_T14_Gen_5_Intel"), repair: "ssd-ram-upgrade-toronto", family: "thinkpad-t14-toronto",
    tips: [["Is the T14 Gen 5 easy to upgrade?", "Yes. Both memory slots and the SSD are replaceable, which is rare on new laptops."]],
  },
  {
    slug: "thinkpad-t14-gen-5-amd", name: "ThinkPad T14 Gen 5 (AMD)", brand: "Lenovo", match: /ThinkPad T14 Gen 5 \(AMD\)/i,
    kind: "14-inch business laptop",
    ram: "Up to 64 GB", ramNote: "Two DDR5-5600 slots, nothing soldered.", ramUpgradable: "yes",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 4.0 x4.",
    charger: "USB-C, 65 W", chargerNote: "Any good 65 W USB-C PD charger works.", battery: "39.3 or 52.5 Wh", batteryNote: "Built in.",
    screen: "14″", weight: "From 1.31 kg", ...WIN11_OK,
    source: PSREF("ThinkPad_T14_Gen_5_AMD"), repair: "ssd-ram-upgrade-toronto", family: "thinkpad-t14-toronto",
    tips: [],
  },
  {
    slug: "thinkpad-t14-gen-7-intel", name: "ThinkPad T14 Gen 7 (Intel)", brand: "Lenovo", match: /ThinkPad T14 Gen 7\b/i,
    kind: "14-inch business laptop",
    ram: "Up to 64 GB", ramNote: "One LPCAMM2 memory module. Unlike soldered memory, it can be swapped.", ramUpgradable: "yes",
    ssd: "M.2 2280", ssdNote: "NVMe SSD up to 2 TB (Gen 4 or Gen 5).",
    charger: "USB-C, 65 W or 100 W", chargerNote: "Lenovo offers 65 W and 100 W USB-C chargers.", battery: "60 or 75 Wh", batteryNote: "Lenovo lists the battery as customer-replaceable.",
    screen: "14″", weight: "From 1.29 kg", win11: "Yes", win11Note: "Ships with Windows 11 Pro.",
    source: { label: "Lenovo T14 Gen 7 (Intel) datasheet", url: "https://www.connection.com/media/vxqciohw/lenovo-thinkpad-t14gen7-datasheet-intel.pdf" },
    repair: "laptop-repair-toronto", family: "thinkpad-t14-toronto",
    tips: [],
  },
  {
    slug: "thinkpad-t14s-gen-3-intel", name: "ThinkPad T14s Gen 3 (Intel)", brand: "Lenovo", match: /ThinkPad T14s Gen 3\b/i,
    kind: "thin 14-inch business laptop",
    ram: "Up to 32 GB", ramNote: "LPDDR5 soldered to the board, no slots. Buy the size you need.", ramUpgradable: "no",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 4.0 x4, up to 2 TB.",
    ...USB_C_45_65, battery: "57 Wh", batteryNote: "Built in.",
    screen: "14″", weight: "From 1.21 kg", ...WIN11_OK,
    source: PSREF("ThinkPad_T14s_Gen_3_Intel"), repair: "laptop-repair-toronto", family: "thinkpad-t14s-toronto",
    tips: [["Can I add RAM to a T14s Gen 3?", "No. The memory is soldered. The SSD can still be upgraded."]],
  },
  {
    slug: "thinkpad-x13-gen-5", name: "ThinkPad X13 Gen 5", brand: "Lenovo", match: /ThinkPad X13 Gen 5\b/i,
    kind: "13-inch ultralight business laptop",
    ram: "16, 32 or 64 GB", ramNote: "LPDDR5X soldered to the board, no slots.", ramUpgradable: "no",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 4.0 x4.",
    ...USB_C_45_65, battery: "41 or 54.7 Wh", batteryNote: "Built in.",
    screen: "13.3″", weight: "From 1.12 kg", win11: "Yes", win11Note: "Core Ultra laptop, ships with Windows 11.",
    source: PSREF("ThinkPad_X13_Gen_5"), repair: "laptop-repair-toronto", family: "thinkpad-x13-toronto",
    tips: [],
  },
  {
    slug: "thinkpad-x1-yoga-gen-6", name: "ThinkPad X1 Yoga Gen 6", brand: "Lenovo", match: /ThinkPad X1 Yoga Gen 6\b/i,
    kind: "14-inch 2-in-1",
    ram: "Up to 32 GB", ramNote: "LPDDR4x soldered to the board, not upgradable.", ramUpgradable: "no",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 4.0 x4, up to 2 TB.",
    ...USB_C_45_65, battery: "57 Wh", batteryNote: "Built in.",
    screen: "14″ touch, folds into a tablet", weight: "From 1.40 kg", ...WIN11_OK,
    source: { label: "Lenovo PSREF spec sheet", url: "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_X1_Yoga_Gen_6/ThinkPad_X1_Yoga_Gen_6_Spec.html" },
    repair: "laptop-repair-toronto", family: "thinkpad-x1-yoga-toronto",
    tips: [],
  },
  {
    slug: "thinkpad-p1-gen-2", name: "ThinkPad P1 Gen 2", brand: "Lenovo", match: /ThinkPad P1 Gen 2\b/i,
    kind: "15.6-inch thin mobile workstation",
    ram: "Up to 64 GB", ramNote: "Two DDR4-2666 slots (ECC or non-ECC).", ramUpgradable: "yes",
    ssd: "2 × M.2 2280", ssdNote: "Two SSD slots, up to 2 TB each.",
    ...SLIM_TIP("135 W"), battery: "80 Wh", batteryNote: "Built in.",
    screen: "15.6″", weight: "From 1.7 kg", win11: "Yes, it can", win11Note: "Lenovo shipped it with Windows 10. Its 9th-gen Intel chip meets Windows 11's processor requirement.",
    source: { label: "Lenovo PSREF spec sheet", url: "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_P1_2nd_Gen/ThinkPad_P1_2nd_Gen_Spec.html" },
    repair: "laptop-repair-toronto", family: "thinkpad-p1-toronto",
    tips: [["Can I add a second SSD?", "Yes. There are two M.2 slots."]],
  },
  {
    slug: "thinkpad-p1-gen-3", name: "ThinkPad P1 Gen 3", brand: "Lenovo", match: /ThinkPad P1 Gen 3\b/i,
    kind: "15.6-inch thin mobile workstation",
    ram: "Up to 64 GB", ramNote: "Two DDR4-2933 slots (ECC or non-ECC).", ramUpgradable: "yes",
    ssd: "2 × M.2 2280", ssdNote: "Two SSD slots, up to 2 TB each.",
    ...SLIM_TIP("135 W or 170 W"), battery: "80 Wh", batteryNote: "Built in.",
    screen: "15.6″", weight: "From 1.7 kg", win11: "Yes, it can", win11Note: "Lenovo shipped it with Windows 10. Its 10th-gen Intel chip meets Windows 11's processor requirement.",
    source: PSREF("ThinkPad_P1_Gen_3"), repair: "laptop-repair-toronto", family: "thinkpad-p1-toronto",
    tips: [["Can I add a second SSD?", "Yes. There are two M.2 slots."]],
  },
  {
    slug: "thinkpad-p1-gen-4", name: "ThinkPad P1 Gen 4", brand: "Lenovo", match: /ThinkPad P1 Gen 4\b/i,
    kind: "16-inch thin mobile workstation",
    ram: "Up to 64 GB", ramNote: "Two DDR4-3200 slots (ECC or non-ECC).", ramUpgradable: "yes",
    ssd: "2 × M.2 2280", ssdNote: "One PCIe 3.0 and one PCIe 4.0 slot.",
    ...SLIM_TIP("135, 170 or 230 W"), battery: "90 Wh", batteryNote: "Built in, Rapid Charge.",
    screen: "16″", weight: "From 1.81 kg", ...WIN11_OK,
    source: { label: "Lenovo PSREF spec sheet", url: "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_P1_Gen_4/ThinkPad_P1_Gen_4_Spec.PDF" },
    repair: "laptop-repair-toronto", family: "thinkpad-p1-toronto",
    tips: [["Which charger does my P1 Gen 4 need?", "Use the wattage printed on your original charger. Models with a bigger NVIDIA card came with 170 W or 230 W."]],
  },
  {
    slug: "thinkpad-p1-gen-5", name: "ThinkPad P1 Gen 5", brand: "Lenovo", match: /ThinkPad P1 Gen 5\b/i,
    kind: "16-inch thin mobile workstation",
    ram: "Up to 64 GB", ramNote: "Two DDR5-4800 slots.", ramUpgradable: "yes",
    ssd: "1 or 2 × M.2 2280", ssdNote: "Two PCIe 4.0 slots on models with Intel, RTX A1000 or A2000 graphics; one slot on models with GeForce or RTX A3000 and up.",
    ...SLIM_TIP("135, 170 or 230 W"), battery: "90 Wh", batteryNote: "Built in, Rapid Charge.",
    screen: "16″", weight: "From 1.81 kg", ...WIN11_OK,
    source: { label: "Lenovo PSREF spec sheet", url: "https://psrefstuff.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_P1_Gen_5/ThinkPad_P1_Gen_5_Spec.PDF" },
    repair: "laptop-repair-toronto", family: "thinkpad-p1-toronto",
    tips: [["Why does my P1 Gen 5 have only one SSD slot?", "Lenovo used the space for cooling on models with the bigger NVIDIA cards (GeForce, RTX A3000 and up)."]],
  },
  {
    slug: "thinkpad-p15-gen-1", name: "ThinkPad P15 Gen 1", brand: "Lenovo", match: /ThinkPad P15 Gen 1\b/i,
    kind: "15.6-inch mobile workstation",
    ram: "Up to 128 GB", ramNote: "Four DDR4-2933 slots (ECC or non-ECC).", ramUpgradable: "yes",
    ssd: "2 × M.2 2280", ssdNote: "Two SSD slots, up to 2 TB each.",
    ...SLIM_TIP("170 W or 230 W"), battery: "94 Wh", batteryNote: "Built in.",
    screen: "15.6″", weight: "From 2.74 kg", win11: "Yes, it can", win11Note: "Lenovo shipped it with Windows 10. Its 10th-gen Intel chip meets Windows 11's processor requirement.",
    source: PSREF("ThinkPad_P15_Gen_1"), repair: "laptop-repair-toronto", family: "thinkpad-p-series-toronto",
    tips: [["How much RAM can a P15 Gen 1 take?", "Up to 128 GB across four slots, more than most laptops ever made."]],
  },
  {
    slug: "thinkpad-p15s-gen-2", name: "ThinkPad P15s Gen 2", brand: "Lenovo", match: /ThinkPad P15s Gen 2\b/i,
    kind: "15.6-inch slim workstation",
    ram: "Up to 48 GB", ramNote: "8 GB or 16 GB soldered, plus one DDR4-3200 slot up to 32 GB.", ramUpgradable: "yes",
    ssd: "1 × M.2 2280", ssdNote: "One NVMe slot, PCIe 3.0 x4, up to 2 TB.",
    ...USB_C_45_65, battery: "57 Wh", batteryNote: "Built in.",
    screen: "15.6″", weight: "From 1.75 kg", ...WIN11_OK,
    source: { label: "Lenovo PSREF spec sheet", url: "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_P15s_Gen_2/ThinkPad_P15s_Gen_2_Spec.html" },
    repair: "laptop-repair-toronto", family: "thinkpad-p-series-toronto",
    tips: [],
  },
  {
    slug: "thinkpad-p15v-gen-3-intel", name: "ThinkPad P15v Gen 3 (Intel)", brand: "Lenovo", match: /ThinkPad P15v Gen 3\b/i,
    kind: "15.6-inch mobile workstation",
    ram: "Up to 64 GB", ramNote: "Two DDR5-4800 slots.", ramUpgradable: "yes",
    ssd: "2 × M.2 2280", ssdNote: "Two PCIe 4.0 slots.",
    ...SLIM_TIP("135 W"), battery: "68 Wh", batteryNote: "Built in, Rapid Charge.",
    screen: "15.6″", weight: "From 2.1 kg", ...WIN11_OK,
    source: PSREF("ThinkPad_P15v_Gen_3_Intel"), repair: "laptop-repair-toronto", family: "thinkpad-p-series-toronto",
    tips: [["Can I add a second SSD?", "Yes. There are two M.2 slots."]],
  },
  {
    slug: "thinkpad-p16-gen-2", name: "ThinkPad P16 Gen 2", brand: "Lenovo", match: /ThinkPad P16 Gen 2\b/i,
    kind: "16-inch workstation",
    ram: "Up to 192 GB", ramNote: "Four DDR5-5600 slots: up to 192 GB non-ECC or 128 GB ECC.", ramUpgradable: "yes",
    ssd: "2 × M.2 2280", ssdNote: "Two PCIe 4.0 slots.",
    ...SLIM_TIP("170 W or 230 W"), battery: "94 Wh", batteryNote: "Built in, Rapid Charge with the 230 W charger.",
    screen: "16″", weight: "From 2.95 kg", ...WIN11_OK,
    source: { label: "Lenovo PSREF spec sheet", url: "https://psrefstuff.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_P16_Gen_2/ThinkPad_P16_Gen_2_Spec.pdf" },
    repair: "laptop-repair-toronto", family: "thinkpad-p-series-toronto",
    tips: [],
  },
  {
    slug: "dell-latitude-3320", name: "Dell Latitude 3320", brand: "Dell", match: /Latitude 3320\b/i,
    kind: "13-inch business laptop",
    ram: "Up to 16 GB", ramNote: "Soldered to the board. Dell says it cannot be upgraded.", ramUpgradable: "no",
    ssd: "1 × M.2 2230/2280", ssdNote: "One SSD slot.",
    charger: "USB-C or barrel, 65 W", chargerNote: "Dell shipped 65 W USB-C and 4.5 mm barrel chargers.", battery: "41 or 54 Wh", batteryNote: "Built in.",
    screen: "13.3″", weight: "From 1.16 kg", win11: "Yes, it can", win11Note: "Its 11th-gen Intel chip meets Windows 11's processor requirement.",
    source: { label: "Dell Latitude 3320 manual", url: "https://dl.dell.com/topicspdf/latitude-13-3320-laptop_Owners-Manual2_de-de.pdf" },
    repair: "laptop-repair-toronto", family: "dell-latitude-toronto",
    tips: [],
  },
  {
    slug: "dell-latitude-5420", name: "Dell Latitude 5420", brand: "Dell", match: /Latitude 5420\b/i,
    kind: "14-inch business laptop",
    ram: "Up to 64 GB", ramNote: "Two DDR4-3200 slots, nothing soldered.", ramUpgradable: "yes",
    ssd: "1 × M.2 2230/2280", ssdNote: "One NVMe slot, PCIe Gen 3 x4.",
    charger: "USB-C, 65 W or 90 W", chargerNote: "Dell shipped 65 W and 90 W USB-C chargers.", battery: "42 or 63 Wh", batteryNote: "Built in.",
    screen: "14″", weight: "Up to 1.37 kg", win11: "Yes", win11Note: "Dell lists Windows 11 for this model.",
    source: { label: "Dell Latitude 5420 manual", url: "https://dl.dell.com/topicspdf/latitude-5420-laptop_owners-manual_de-de.pdf" },
    repair: "ssd-ram-upgrade-toronto", family: "dell-latitude-toronto",
    tips: [],
  },
  {
    slug: "dell-latitude-7430", name: "Dell Latitude 7430", brand: "Dell", match: /Latitude 7430\b/i,
    kind: "14-inch premium business laptop",
    ram: "Up to 32 GB", ramNote: "Soldered to the board. Dell says it cannot be upgraded.", ramUpgradable: "no",
    ssd: "1 × M.2 2230/2280", ssdNote: "One SSD slot.",
    charger: "USB-C, 60 to 90 W", chargerNote: "Dell shipped 60 W, 65 W and 90 W USB-C chargers.", battery: "41 or 58 Wh", batteryNote: "Built in.",
    screen: "14″", weight: "From 1.22 kg", win11: "Yes", win11Note: "Dell lists Windows 11 for this model.",
    source: { label: "Dell Latitude 7430 manual", url: "https://inquirecontent2.ingrammicro.com/User-Manual/1073605103.pdf" },
    repair: "laptop-repair-toronto", family: "dell-latitude-toronto",
    tips: [],
  },
  {
    slug: "dell-precision-3580", name: "Dell Precision 3580", brand: "Dell", match: /Precision 3580\b/i,
    kind: "15.6-inch mobile workstation",
    ram: "Up to 64 GB", ramNote: "Two DDR5-4800 slots.", ramUpgradable: "yes",
    ssd: "M.2 2230/2280", ssdNote: "NVMe SSD up to 2 TB.",
    charger: "USB-C, 65 to 130 W", chargerNote: "65 W for models with Intel graphics; 100 W or 130 W for models with an NVIDIA card.", battery: "Up to 54 Wh", batteryNote: "Built in, ExpressCharge.",
    screen: "15.6″", weight: "From 1.61 kg", win11: "Yes", win11Note: "Dell lists Windows 11 for this model.",
    source: { label: "Dell Precision 3580 spec sheet", url: "https://www.delltechnologies.com/asset/en-us/products/workstations/technical-support/precision-3580-spec-sheet.pdf" },
    repair: "laptop-repair-toronto", family: "dell-precision-toronto",
    tips: [],
  },
  {
    slug: "dell-precision-5570", name: "Dell Precision 5570", brand: "Dell", match: /Precision 5570\b/i,
    kind: "15.6-inch thin mobile workstation",
    ram: "Up to 64 GB", ramNote: "Two DDR5 slots.", ramUpgradable: "yes",
    ssd: "2 × M.2 2230/2280", ssdNote: "Two SSD slots.",
    charger: "USB-C, 90 W or 130 W", chargerNote: "Use 130 W on models with an NVIDIA card.", battery: "56 or 86 Wh", batteryNote: "Built in.",
    screen: "15.6″", weight: "See Dell's sheet", win11: "Yes", win11Note: "Dell lists Windows 11 for this model.",
    source: { label: "Dell Precision 5570 technical guidebook", url: "https://www.delltechnologies.com/asset/en-us/products/workstations/technical-support/precision-5570-technical-guidebook.pdf" },
    repair: "laptop-repair-toronto", family: "dell-precision-toronto",
    tips: [["Can I add a second SSD?", "Yes. There are two M.2 slots."]],
  },
  {
    slug: "dell-pro-max-16", name: "Dell Pro Max 16", brand: "Dell", match: /Dell Pro Max 16\b/i,
    kind: "16-inch mobile workstation",
    ram: "Up to 64 GB", ramNote: "DDR5 memory modules (SODIMM or CSoDIMM), not soldered.", ramUpgradable: "yes",
    ssd: "M.2 2230/2280", ssdNote: "NVMe Gen 4 SSD.",
    charger: "USB-C, 100 W or 130 W", chargerNote: "Dell ships 100 W and 130 W USB-C chargers.", battery: "64 or 96 Wh", batteryNote: "Built in.",
    screen: "16″", weight: "From 2.10 kg", win11: "Yes", win11Note: "Ships with Windows 11.",
    source: { label: "Dell Pro Max 16 spec sheet", url: "https://www.delltechnologies.com/asset/en-us/products/workstations/technical-support/dell-pro-max-16-laptop-spec-sheet.pdf" },
    repair: "laptop-repair-toronto", family: "dell-precision-toronto",
    tips: [],
  },
  {
    slug: "surface-pro-9-intel", name: "Surface Pro 9 (Intel)", brand: "Microsoft", match: /Surface Pro 9\b/i,
    kind: "13-inch tablet and laptop",
    ram: "8, 16 or 32 GB", ramNote: "Built in. Pick the size you need when you buy.", ramUpgradable: "no",
    ssd: "Removable SSD", ssdNote: "Microsoft lists a removable SSD (128 GB to 1 TB) under a door on the back.",
    charger: "Surface Connect or USB-C", chargerNote: "Charges with the Surface charger or a USB-C charger.", battery: "47.7 Wh", batteryNote: "Microsoft rates it up to 15.5 hours of typical use.",
    screen: "13″ 2880 × 1920 touch", weight: "879 g without keyboard", win11: "Yes", win11Note: "Ships with Windows 11.",
    source: { label: "Microsoft Surface Pro 9 specs", url: "https://support.microsoft.com/en-US/surface/models/surface-pro-9-features-and-specs" },
    repair: "laptop-repair-toronto", family: "surface-pro-toronto",
    tips: [["Can the SSD be upgraded?", "Yes. Microsoft made the SSD removable. We can fit a bigger one and move your files."]],
  },
  {
    slug: "surface-pro-8", name: "Surface Pro 8", brand: "Microsoft", match: /Surface Pro 8\b/i,
    kind: "13-inch tablet and laptop",
    ram: "8, 16 or 32 GB", ramNote: "Built in. Pick the size you need when you buy.", ramUpgradable: "no",
    ssd: "Removable SSD", ssdNote: "Microsoft lists a removable SSD (128 GB to 1 TB).",
    charger: "Surface Connect or USB-C", chargerNote: "Charges with the Surface charger or a USB-C charger.", battery: "51.5 Wh", batteryNote: "Microsoft rates it up to 16 hours of typical use.",
    screen: "13″ 2880 × 1920 touch", weight: "891 g without keyboard", win11: "Yes", win11Note: "Microsoft lists Windows 11.",
    source: { label: "Microsoft Surface Pro 8 specs", url: "https://support.microsoft.com/en-US/surface/models/surface-pro-8-features-and-specs" },
    repair: "laptop-repair-toronto", family: "surface-pro-toronto",
    tips: [["Can the SSD be upgraded?", "Yes. Microsoft made the SSD removable."]],
  },
];

export const guideBySlug = (slug: string) => MODEL_GUIDES.find((g) => g.slug === slug);
export const guideFor = (name: string) => MODEL_GUIDES.find((g) => g.match.test(name));

export function guideFaq(g: ModelGuide): [string, string][] {
  const up = { yes: "Yes.", no: "No.", depends: "It depends on the version." }[g.ramUpgradable];
  return [
    [`What is the maximum RAM on the ${g.name}?`, `${g.ram}. ${g.ramNote}`],
    [`Can I upgrade the RAM on the ${g.name}?`, `${up} ${g.ramNote} We do RAM and SSD upgrades in East York: send a picture and you get a price before any work starts.`],
    [`How many SSD slots does the ${g.name} have?`, `${g.ssd}. ${g.ssdNote}`],
    [`Which charger does the ${g.name} use?`, `${g.charger}. ${g.chargerNote}`],
    [`How big is the battery?`, `${g.battery}. ${g.batteryNote}`],
    [`Does the ${g.name} run Windows 11?`, `${g.win11}. ${g.win11Note}`],
    ...g.tips,
    ["Can you repair or upgrade mine?", "Yes. Send a picture of the problem and the model label. You get a price before any work starts. We serve Toronto and the GTA, and you can drop off in East York."],
  ];
}
