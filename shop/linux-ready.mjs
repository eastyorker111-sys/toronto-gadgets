// Models on an official Linux certified list (/linux-laptops and the Linux note on product pages).
// Every line was read on 2027-01-02 from ubuntu.com/certified (the linked page) and Red Hat's hardware
// catalogue. Don't add a model or a release without opening its page there: a near match (another
// generation, an AMD version) is a different certificate. `name` must equal the shop item's name.
// `tested` is the closest setup Ubuntu tested, which can differ from the parts in the unit we sell.
// Nabil agreed on 2027-01-02 to sell with Linux installed. We install Linux Mint, whose makers allow it
// (linuxmint.com/faq.php). Don't advertise "Ubuntu installed": Canonical wants written permission for
// shops that use its name (canonical.com/legal/intellectual-property-policy).
// Not listed by Ubuntu on that day: HP ZBook Power G7 and G9, EliteBook 850 G6, any Surface.
const RH = "https://catalog.redhat.com/en/hardware/system/detail/";
const U = "https://ubuntu.com/certified/";

export const LINUX_READY = [
  { name: "Dell Latitude 3320", ubuntu: `${U}202012-28576`, release: "20.04 LTS", tested: "Core i5-1145G7, Intel graphics" },
  { name: "Dell Latitude 5420", ubuntu: `${U}202010-28335`, release: "20.04 LTS", tested: "Core i7-1165G7, Intel graphics" },
  { name: "Dell Latitude 7430", ubuntu: `${U}202201-29853`, release: "20.04 LTS", tested: "Core i7-1265U, Intel graphics" },
  { name: "Dell Precision 3580", ubuntu: `${U}202212-30932`, release: "22.04 LTS", tested: "Core i7-1360P, NVIDIA RTX A500" },
  { name: "Dell Precision 5570", ubuntu: `${U}202112-29759`, release: "20.04 LTS", tested: "Core i5-12600H, NVIDIA RTX A1000", redhat: `${RH}139827` },
  { name: "Dell Pro 16 Plus", ubuntu: `${U}202412-36132`, release: "24.04 LTS", tested: "Core Ultra 7 265U, Intel graphics" },
  { name: "Dell Pro Max 16", ubuntu: `${U}202412-36119`, release: "24.04 LTS", tested: "Core Ultra 7 255H, Intel graphics" },
  { name: "HP Elite x360 830 G10", ubuntu: `${U}202302-31231`, release: "22.04 LTS", tested: "Core i5-1345U, Intel graphics", note: "The built-in mobile data modem, if there is one, was not tested." },
  { name: "HP EliteBook 830 G11", ubuntu: `${U}202312-33288`, release: "22.04 LTS", tested: "Core Ultra 7 155U, Intel graphics" },
  { name: "HP EliteBook 850 G8", ubuntu: `${U}202103-28761`, release: "20.04 LTS", tested: "Core i5-1145G7, Intel graphics", note: "Ubuntu says the fingerprint reader and mobile data modem are not supported." },
  { name: "HP EliteBook 860 G9", ubuntu: `${U}202201-29868`, release: "20.04 LTS", tested: "Core i7-1260P, Intel graphics", note: "Ubuntu says the mobile data modem, if there is one, does not work properly." },
  { name: "HP ZBook Fury 15 G8", ubuntu: `${U}202105-29011`, release: "20.04 LTS", tested: "Core i7-11850H, NVIDIA T1200", note: "Ubuntu lists a sleep problem with some USB-C to HDMI adapters. Read its page first." },
  { name: "Lenovo ThinkPad P1 Gen 2", ubuntu: `${U}201908-27279`, release: "18.04 LTS", tested: "Xeon E-2276M, NVIDIA Quadro T1000", redhat: `${RH}44016` },
  { name: "Lenovo ThinkPad P1 Gen 3", ubuntu: `${U}202009-28225`, release: "20.04 LTS", tested: "Core i7-10850H, NVIDIA Quadro T1000", redhat: `${RH}71685` },
  { name: "Lenovo ThinkPad P1 Gen 4", ubuntu: `${U}202107-29278`, release: "20.04 LTS", tested: "Core i7-11850H, NVIDIA T1200", redhat: `${RH}135617` },
  { name: "Lenovo ThinkPad P1 Gen 5", ubuntu: `${U}202208-30494`, release: "22.04 LTS", tested: "Core i7-12800H, NVIDIA RTX 3070 Ti", redhat: `${RH}216557`, note: "Ubuntu did not list an RTX 3080 Ti version, and says mirrored display can't be chosen on the NVIDIA graphics." },
  { name: "Lenovo ThinkPad P15 Gen 1", ubuntu: `${U}202008-28201`, release: "20.04 LTS", tested: "Core i7-10850H, NVIDIA Quadro RTX 3000", redhat: `${RH}72245` },
  { name: "Lenovo ThinkPad P15s Gen 2", ubuntu: `${U}202104-28950`, release: "20.04 LTS", tested: "Core i7-1165G7, NVIDIA T500" },
  { name: "Lenovo ThinkPad P16 Gen 2", ubuntu: `${U}202307-31829`, release: "22.04 LTS", tested: "Core i7-13700HX, NVIDIA RTX 2000 Ada", redhat: `${RH}233967`, note: "Ubuntu says the mobile data modem, if there is one, does not work properly." },
  { name: "Lenovo ThinkPad T14 Gen 2", ubuntu: `${U}202104-28912`, release: "20.04 LTS", tested: "Core i7-1165G7, NVIDIA MX450", redhat: `${RH}126165` },
  { name: "Lenovo ThinkPad T14 Gen 3", ubuntu: `${U}202205-30328`, release: "20.04 LTS", tested: "Core i5-1240P, NVIDIA MX550", redhat: `${RH}217607`, note: "Ubuntu says one mobile data modem (Quectel EM05-G) was not supported." },
  { name: "Lenovo ThinkPad T14 Gen 4", ubuntu: `${U}202303-31392`, release: "22.04 LTS", tested: "Core i7-1370P, NVIDIA MX550", redhat: `${RH}236247` },
  { name: "Lenovo ThinkPad T14 Gen 5", ubuntu: `${U}202405-34010`, release: "22.04 LTS", tested: "Core Ultra 7 155H, Intel graphics", redhat: `${RH}253907` },
  { name: "Lenovo ThinkPad T14 Gen 7", ubuntu: `${U}202604-38632`, release: "24.04 LTS", tested: "Core Ultra X7 368H, Intel graphics", redhat: `${RH}317537` },
  { name: "Lenovo ThinkPad T14s Gen 3", ubuntu: `${U}202205-30341`, release: "20.04 LTS", tested: "Core i5-1250P, Intel graphics", redhat: `${RH}147847` },
  { name: "Lenovo ThinkPad X1 Yoga Gen 6", ubuntu: `${U}202102-28709`, release: "20.04 LTS", tested: "Core i7-1185G7, Intel graphics", redhat: `${RH}121835` },
  { name: "Lenovo ThinkPad X13 Gen 5", ubuntu: `${U}202404-33958`, release: "22.04 LTS", tested: "Core Ultra 5 135U, Intel graphics" },
];

const BY_NAME = new Map(LINUX_READY.map((m) => [m.name.toLowerCase(), m]));
/** The certificate for a shop item, or undefined. Exact name only; AMD parts never match an Intel certificate. */
export function linuxOf(item) {
  if (/\bAMD\b|Ryzen/i.test([item.name, ...(item.specs || [])].join(" "))) return undefined;
  return BY_NAME.get(item.name.trim().toLowerCase());
}
