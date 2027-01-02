// Picks for /powerful-laptops (by type of work) and /private-ai-laptops (AI that runs on the laptop itself).
// Everything is decided by shop/requirements.mjs from the listing. A fact the listing doesn't give is "ask".
import { check, facts, level } from "./requirements.mjs";
import { isLaptop, readSpecs } from "./specs.mjs";
import { programBySlug } from "./software.mjs";

const real = (i) => isLaptop(i) && i.stock > 0 && !/^apple/i.test(i.name);
/** Our line for "powerful": 16 GB or more with a separate graphics card, or 32 GB or more without one. */
export const powerful = (item) => {
  if (!real(item)) return false;
  const f = facts(item);
  return (f.ram ?? 0) >= 32 || ((f.ram ?? 0) >= 16 && f.card !== "none");
};
const byPower = (a, b) => {
  const x = facts(a), y = facts(b);
  return (y.vram ?? 0) - (x.vram ?? 0) || (y.ram ?? 0) - (x.ram ?? 0) || (y.speed ?? 0) - (x.speed ?? 0) || a.price - b.price;
};
/** Every powerful laptop in stock, strongest first: graphics memory, then memory, then processor. */
export const powerList = (items) => items.filter(powerful).sort(byPower);

// `by` is the program whose published list does the sorting; `needs` is used where no single program fits.
export const JOBS = [
  { key: "cad", title: "CAD, engineering and architecture", by: "revit", programs: ["autocad", "revit", "solidworks", "sketchup"],
    say: "Drawings and 3D models lean on the graphics card. Start at 16 GB of memory and a 4 GB card, and step up to 32 GB for bigger models." },
  { key: "video", title: "Video editing", by: "premiere-pro", programs: ["premiere-pro", "after-effects"],
    say: "A 4 GB graphics card does HD video. For 4K, Adobe recommends 32 GB of memory and a card with 8 GB." },
  { key: "3d", title: "3D and rendering", programs: ["blender", "sketchup"],
    needs: { min: { ram: 16, cores: 8, vram: 4 }, rec: programBySlug("blender").rec },
    say: "Blender opens on a simple laptop, but rendering uses everything you give it, so these all have a graphics card. Blender recommends 32 GB of memory, 8 processor cores and an 8 GB graphics card." },
  { key: "photo", title: "Photo and design", by: "photoshop", programs: ["photoshop"],
    say: "For big photos and many layers, 16 GB of memory and a 4 GB graphics card is what Adobe recommends." },
  { key: "data", title: "Coding, data and lots open at once", programs: ["matlab", "power-bi", "arcgis-pro"],
    needs: { min: { ram: 32 }, rec: { ram: 32, cores: 8 } },
    say: "Here memory matters more than graphics, so these start at 32 GB. More processor cores help when several things run together. This one is our own guide, not a software maker's list." },
];
export const jobNeeds = (job) => job.needs ?? programBySlug(job.by);

/** Up to four laptops for a job: the lowest price that does it, the lowest with 32 GB, the lowest price at the recommended level, and the strongest. */
export function jobPicks(items, job) {
  const needs = jobNeeds(job);
  const fits = items.filter(powerful).map((item) => ({ item, ...level(item, needs) })).filter((f) => f.level === "recommended" || f.level === "minimum");
  const cheap = [...fits].sort((a, b) => a.item.price - b.item.price || a.item.sku.localeCompare(b.item.sku));
  const picks = [];
  const take = (fit, label) => fit && !picks.some((p) => p.item.id === fit.item.id) && picks.push({ ...fit, label });
  take(cheap[0], cheap[0]?.level === "recommended" ? "Lowest price at the recommended level" : "Lowest price to start with");
  take(cheap.find((f) => facts(f.item).ram >= 32), "32 GB for the lowest price");
  take(cheap.find((f) => f.level === "recommended"), "Meets the recommended level");
  take([...fits].sort((a, b) => byPower(a.item, b.item))[0], "Strongest we have");
  return { picks, count: fits.length };
}

// AI models that run on a laptop, smallest first. `gb` is the maker's or LM Studio's own number for the
// model alone; Windows and the conversation need room on top. Checked on AI_CHECKED.
export const AI_CHECKED = "2027-01-01";
const GEMMA = "https://ai.google.dev/gemma/docs/core";
export const AI_MODELS = [
  { name: "Gemma 4 E4B", maker: "Google", gb: 4.5, needs: "4.5 GB", laptop: "16 GB", source: GEMMA },
  { name: "Gemma 4 12B", maker: "Google", gb: 6.7, needs: "6.7 GB", laptop: "16 GB", source: GEMMA },
  { name: "gpt-oss-20b", maker: "OpenAI", gb: 14, needs: "14 GB", laptop: "32 GB", source: "https://ollama.com/library/gpt-oss" },
  { name: "Gemma 4 26B", maker: "Google", gb: 14.4, needs: "14.4 GB", laptop: "32 GB", source: GEMMA },
  { name: "Qwen4 35B", maker: "Qwen", gb: 22, needs: "22 GB", laptop: "32 GB is tight, 64 GB is easier", source: "https://lmstudio.ai/models/qwen4" },
  { name: "gpt-oss-120b", maker: "OpenAI", gb: 65, needs: "65 GB", laptop: "More than 64 GB", source: "https://lmstudio.ai/models/openai/gpt-oss-120b" },
];

/** Laptops for AI that runs without internet, in groups. LM Studio recommends 16 GB of memory and 4 GB of graphics memory on Windows. */
export function aiGroups(items) {
  const g = { strong: [], mid: [], slow: [], small: [], ask: [] };
  for (const item of items.filter(real)) {
    const ram = readSpecs(item).ram ?? 0;
    if (ram < 16) continue;
    const big = ram >= 32;
    const none = facts(item).card === "none";
    const [v4] = check(item, { vram: 4 }), [v8] = check(item, { vram: 8 });
    let key = null;
    if (v8.state === "yes" && big) key = "strong";
    else if (v4.state === "yes") key = big ? "mid" : "small";
    else if (v4.state === "ask") key = "ask";
    else if (none && big) key = "slow";
    if (!key) continue;
    const needs = { ram: big ? 32 : 16, ...(none ? {} : { vram: key === "strong" ? 8 : 4 }) };
    g[key].push({ item, level: key, next: [], checks: check(item, needs) });
  }
  for (const list of Object.values(g)) list.sort((a, b) => a.item.price - b.item.price || a.item.sku.localeCompare(b.item.sku));
  return g;
}
