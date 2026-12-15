import { notFound } from "next/navigation";
import "../shop.css";
import ProductDetail from "../ProductDetail";
import { catLabel, money, shopItems } from "../../lib/shop";
export function generateStaticParams() { return shopItems.map((p) => ({ slug: p.slug })); }
export const dynamicParams = false;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = shopItems.find((x) => x.slug === slug);
  if (!p) return {};
  const cond = p.condition.startsWith("Tested") ? "Tested & used, prestige condition" : p.condition;
  return {
    title: `${p.name}${p.specs[0] ? `, ${p.specs[0]}` : ""} – ${money(p.price)} | Toronto Gadgets`,
    description: `${p.name}${p.specs.length ? ` (${p.specs.join(", ")})` : ""}. ${cond}. ${money(p.price)} plus HST. Pickup in Toronto, GTA delivery or shipping in Canada.`,
    alternates: { canonical: `/shop/${p.slug}` },
  };
}
export default async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = shopItems.find((x) => x.slug === slug);
  if (!p) notFound();
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku, category: catLabel(p.category),
    description: [p.blurb, p.specs.join(", "), p.condition].filter(Boolean).join(". "),
    brand: { "@type": "Brand", name: p.name.startsWith("MacBook") ? "Apple" : p.name.split(" ")[0] },
    ...(p.localImage ? { image: `https://torontogadgets.com${p.localImage}` } : {}),
    offers: {
      "@type": "Offer", url: `https://torontogadgets.com/shop/${p.slug}`, priceCurrency: "CAD", price: (p.price / 100).toFixed(2),
      availability: p.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: p.condition === "New" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
      seller: { "@type": "Organization", name: "Toronto Gadgets" },
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductDetail initial={p} />
    </>
  );
}
