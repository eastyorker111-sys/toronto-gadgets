import { notFound } from "next/navigation";
import "../shop.css";
import "../tools.css";
import "../product.css";
import ProductDetail from "../ProductDetail";
import LaptopAnswers from "../LaptopAnswers";
import { catLabel, grade, money, shopItems } from "../../lib/shop";
// @ts-ignore plain JS module shared with the build scripts
import { productJsonLd, breadcrumbJsonLd, nameWithKind, pageTitle, usedPrefix } from "../../../shop/google.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { familyHeading, familyOf } from "../../../shop/families.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { isLaptop } from "../../../shop/specs.mjs";
import media from "../../data/laptop-media.json";
export function generateStaticParams() { return shopItems.map((p) => ({ slug: p.slug })); }
export const dynamicParams = false;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = shopItems.find((x) => x.slug === slug);
  if (!p) return {};
  const cond = p.condition.startsWith("Tested") ? `Tested & used, ${grade(p.condition).label}` : p.condition;
  const kind = nameWithKind(p);
  // The picture people see when this link is shared on WhatsApp, Facebook or in a text.
  const share = (media as Record<string, { share: string }>)[p.sku]?.share;
  const title = `${p.name}, ${money(p.price)}`;
  const text = `${cond}. ${p.specs.join(", ")}${p.specs.length ? ". " : ""}15-day warranty. Free pickup in Toronto or shipping across Canada.`;
  return {
    title: `${usedPrefix(p)}${pageTitle(p, shopItems)} – ${money(p.price)} | Toronto`,
    description: `${usedPrefix(p)}${kind}${p.specs.length ? ` (${p.specs.join(", ")})` : ""} for sale in Toronto. ${cond}. ${money(p.price)} plus tax. Free Toronto pickup or Canada Post tracked shipping. 15-day warranty.`,
    alternates: { canonical: `/shop/${p.slug}`, ...(isLaptop(p) ? { languages: { "en-CA": `/shop/${p.slug}`, "fr-CA": `/fr/ordinateurs/${p.slug}`, "x-default": `/shop/${p.slug}` } } : {}) },
    ...(share ? {
      openGraph: { type: "website", siteName: "Toronto Gadgets", locale: "en_CA", url: `/shop/${p.slug}`, title, description: text, images: [{ url: share, width: 1200, height: 630, alt: `${p.name}, ${p.condition}, at Toronto Gadgets` }] },
      twitter: { card: "summary_large_image" as const, title, description: text, images: [share] },
    } : {}),
  };
}
export default async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = shopItems.find((x) => x.slug === slug);
  if (!p) notFound();
  const family = familyOf(p);
  const ld = [productJsonLd(p, catLabel(p.category)), breadcrumbJsonLd(p, family && { slug: family.slug, heading: familyHeading(family) })];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductDetail initial={p}><LaptopAnswers item={p} /></ProductDetail>
    </>
  );
}
