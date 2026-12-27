import { notFound } from "next/navigation";
import "../shop.css";
import "../tools.css";
import "../product.css";
import ProductDetail from "../ProductDetail";
import { catLabel, grade, money, shopItems } from "../../lib/shop";
// @ts-ignore plain JS module shared with the build scripts
import { productJsonLd, breadcrumbJsonLd, nameWithKind, pageTitle, usedPrefix } from "../../../shop/google.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { familyHeading, familyOf } from "../../../shop/families.mjs";
export function generateStaticParams() { return shopItems.map((p) => ({ slug: p.slug })); }
export const dynamicParams = false;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = shopItems.find((x) => x.slug === slug);
  if (!p) return {};
  const cond = p.condition.startsWith("Tested") ? `Tested & used, ${grade(p.condition).label}` : p.condition;
  const kind = nameWithKind(p);
  return {
    title: `${usedPrefix(p)}${pageTitle(p, shopItems)} – ${money(p.price)} | Toronto`,
    description: `${usedPrefix(p)}${kind}${p.specs.length ? ` (${p.specs.join(", ")})` : ""} for sale in Toronto. ${cond}. ${money(p.price)} plus tax. Free Toronto pickup or Canada Post tracked shipping. 15-day warranty.`,
    alternates: { canonical: `/shop/${p.slug}` },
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
      <ProductDetail initial={p} />
    </>
  );
}
