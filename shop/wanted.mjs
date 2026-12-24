// "Find me a device" requests: does an item on the shelf match what someone typed?
// Every meaningful word must appear in the item's name or specs, and at least two are needed,
// so "Dell laptop" never matches every Dell. A person checks each match before the customer hears about it.
const FILLER = new Set("a an the i im am me my we need want looking for find some any or and with in of to used new tested laptop laptops computer notebook phone cell cellphone smartphone tablet pc device something around about under up max budget please good condition unlocked ram ssd storage memory inch".split(" "));

/** "ThinkPad T14 Gen 2, 16 GB" -> ["thinkpad","t14","gen2","16gb"]. Sizes and generations stay in one piece. */
export const words = (text) => String(text || "").toLowerCase()
  .replace(/(\d+)\s*(gb|tb)\b/g, " $1$2 ")
  .replace(/\bgen(?:eration)?\.?\s*(\d+)/g, " gen$1 ")
  .replace(/\b(\d+)(?:st|nd|rd|th)\s+gen(?:eration)?\b/g, " gen$1 ")
  .split(/[^a-z0-9]+/).filter(Boolean);

/** In-stock items that fit the request, cheapest first. maxCents 0 means no budget was given. */
export function matchWanted(device, maxCents, items) {
  const need = [...new Set(words(device).filter((w) => !FILLER.has(w)))];
  if (need.length < 2) return [];
  return items.filter((i) => {
    if (!(i.stock > 0) || (maxCents && i.price > maxCents)) return false;
    const has = new Set(words(`${i.name} ${i.specs.join(" ")}`));
    return need.every((w) => has.has(w));
  }).sort((a, b) => a.price - b.price);
}
