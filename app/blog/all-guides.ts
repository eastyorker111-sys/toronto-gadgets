// One list of every guide on /blog, in one shape, so the hub and the article page share a design.
import { guides as businessGuides } from "./guides";
import { buyerGuides, type Block, type BuyerGuide } from "./buyer-guides";
import { serverGuide } from "./server-guide";
import data from "../data/guides.json";
import { groupByModel, shopItems, type ShopItem } from "../lib/shop";

export type GuideView = {
  slug: string; href: string; title: string; seoTitle: string; description: string; kicker: string;
  dek: string; quick: string; cut: string; cutAlt: string; date: string; updated?: string; readTime: string;
  audience: "home" | "business";
  sections: { title: string; blocks: Block[] }[];
  shop?: BuyerGuide["shop"]; faq: [string, string][]; sources?: { label: string; url: string }[];
  cta?: { href: string; label: string }; video?: GuideVideo;
  /** The main thing people search, shown on the video and card. */
  topic?: string;
  /** Searched phrases for the structured data and tags. Each one should also be true of the text people read. */
  keywords?: string[];
  /** Opening words: the worry that brought the reader here, and that we are here to help. */
  worry?: string;
};
/** 20-second phone video, card and thumbnail made from the guide by scripts/guide-media.mjs. */
export type GuideVideo = { title: string; hook: string; hook2: string; steps: string[] };

// Guides from app/data/guides.json: one entry there becomes the page, card, video page, feed item,
// sitemap line and llms.txt line. `shop` filters are plain data so the scripts can read the file too.
type JsonGuide = Omit<GuideView, "href" | "audience" | "shop"> & {
  shop?: { title: string; href: string; match?: string; maxPrice?: number; tested?: boolean; categories?: string };
};
const fromJson = ({ shop, ...g }: JsonGuide): GuideView => ({
  ...g, href: `/blog/${g.slug}`, audience: "home",
  shop: shop && {
    title: shop.title, href: shop.href,
    match: (p) => (!shop.match || new RegExp(shop.match).test(p.name)) && (!shop.maxPrice || p.price <= shop.maxPrice)
      && (!shop.tested || p.condition.startsWith("Tested")) && (!shop.categories || new RegExp(shop.categories).test(p.category)),
  },
});
const jsonGuides = (data as unknown as JsonGuide[]).map(fromJson);
export const guideVideos = jsonGuides.filter((g): g is GuideView & { video: GuideVideo } => !!g.video);
/** What the card, thumbnail and video show, for picture descriptions. */
export const videoAlt = (g: GuideView & { video: GuideVideo }) => `${g.topic ? `${g.topic}. ` : ""}${g.video.title}: ${g.video.steps.join(", ")}.`;
export const guideImage = (g: GuideView) => (g.video ? `/guides/${g.slug}.jpg` : undefined);

const buyerWorries: Record<string, string> = {
  "buy-used-business-laptop-toronto": "We know the worry: you hand over your money, and a week later something stops working. Here is what we check on every laptop, so you can check it too, wherever you buy.",
  "thinkpad-t14-vs-x13": "We know it's hard to choose from a list of numbers. Think about your own day instead: do you carry it, or does it sit on a desk? We'll help you from there.",
  "tested-and-used-grades-explained": "We know the worry with buying used: will it look the way they said? Here is exactly what each grade means. Want more pictures of a laptop? Just ask us.",
  "used-surface-pro-buying-guide": "We know how easy it is to buy the right tablet with the wrong keyboard. Here's how to avoid that, and we're here if you'd like us to check a model with you.",
  "will-a-used-laptop-run-windows-11": "We know the worry: you buy a laptop, and it can't be updated. Two minutes now saves you that. Not sure about a model? Send us its name and we'll check it with you.",
  "used-mobile-workstation-guide": "We know a slow computer costs you hours when a deadline is close. Tell us the software you use, and we'll help you find the machine that fits it, not the biggest one.",
};
const fromBuyer = (g: BuyerGuide): GuideView => ({ ...g, worry: buyerWorries[g.slug], href: `/blog/${g.slug}`, audience: "home" });

const businessCuts: Record<string, string> = { "/laptops": "mbp16", "/workstations": "p53", "/services": "hub" };
const fromBusiness = (g: (typeof businessGuides)[number]): GuideView => ({
  slug: g.slug, href: `/blog/${g.slug}`, title: g.title, seoTitle: `${g.title} | Toronto Gadgets`, description: g.description,
  kicker: "For business", dek: g.description, quick: g.intro, cut: businessCuts[g.category] || "hub", cutAlt: "",
  date: "2026-10-30", readTime: g.readTime, audience: "business",
  sections: g.sections.map((s) => ({ title: s.title, blocks: [...s.paragraphs.map((p) => ({ p })), ...(s.checklist ? [{ list: s.checklist }] : [])] })),
  faq: [], sources: g.sources, cta: { href: g.category, label: g.categoryLabel },
});

export const allGuides: GuideView[] = [buyerGuides.map(fromBuyer)[0], ...jsonGuides, ...buyerGuides.map(fromBuyer).slice(1), serverGuide, ...businessGuides.map(fromBusiness)];

/** Older hand-written business article that has its own page. */
export const extraBusiness = [
  { href: "/blog/it-hardware-procurement-guide", title: "The complete guide to IT hardware procurement for Canadian businesses", kicker: "For business", readTime: "8 min read", cut: "hub" },
];

/** In-stock products for a guide: one card per model, cheapest first. */
export function guideProducts(g: GuideView, max = 8): { p: ShopItem; options: ShopItem[] }[] {
  if (!g.shop) return [];
  const list = shopItems.filter((p) => p.stock > 0 && g.shop!.match(p));
  return groupByModel(list)
    .map(({ items }) => ({ p: items[0], options: items }))
    .sort((a, b) => a.p.price - b.p.price)
    .slice(0, max);
}
