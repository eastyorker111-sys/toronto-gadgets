// One list of every guide on /blog, in one shape, so the hub and the article page share a design.
import { guides as businessGuides } from "./guides";
import { buyerGuides, type Block, type BuyerGuide } from "./buyer-guides";
import { groupByModel, shopItems, type ShopItem } from "../lib/shop";

export type GuideView = {
  slug: string; href: string; title: string; seoTitle: string; description: string; kicker: string;
  dek: string; quick: string; cut: string; cutAlt: string; date: string; readTime: string;
  audience: "home" | "business";
  sections: { title: string; blocks: Block[] }[];
  shop?: BuyerGuide["shop"]; faq: [string, string][]; sources?: { label: string; url: string }[];
  cta?: { href: string; label: string };
};

const fromBuyer = (g: BuyerGuide): GuideView => ({ ...g, href: `/blog/${g.slug}`, audience: "home" });

const businessCuts: Record<string, string> = { "/laptops": "mbp16", "/workstations": "p53", "/services": "hub" };
const fromBusiness = (g: (typeof businessGuides)[number]): GuideView => ({
  slug: g.slug, href: `/blog/${g.slug}`, title: g.title, seoTitle: `${g.title} | Toronto Gadgets`, description: g.description,
  kicker: "For business", dek: g.description, quick: g.intro, cut: businessCuts[g.category] || "hub", cutAlt: "",
  date: "2026-10-30", readTime: g.readTime, audience: "business",
  sections: g.sections.map((s) => ({ title: s.title, blocks: [...s.paragraphs.map((p) => ({ p })), ...(s.checklist ? [{ list: s.checklist }] : [])] })),
  faq: [], sources: g.sources, cta: { href: g.category, label: g.categoryLabel },
});

export const allGuides: GuideView[] = [...buyerGuides.map(fromBuyer), ...businessGuides.map(fromBusiness)];

/** Older hand-written business articles that have their own pages. */
export const extraBusiness = [
  { href: "/blog/dell-vs-hpe-servers", title: "Dell PowerEdge vs HPE ProLiant: which server is right for your business?", kicker: "For business", readTime: "6 min read", cut: "hub" },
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
