import { notFound } from "next/navigation";
import { shopItems, type ShopItem } from "../../../lib/shop";
import { frMoney } from "../../money";
import FrProduct from "../FrProduct";
// @ts-ignore plain JS module shared with the build scripts
import { SITE, frCondition, frDescription, frenchItems, frKind, frName, frPath, frSpecs, frTitle } from "../../../../shop/french.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { productJsonLd } from "../../../../shop/google.mjs";
const list: ShopItem[] = frenchItems(shopItems);
export const dynamicParams = false;
export function generateStaticParams() { return list.map((p) => ({ slug: p.slug })); }
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = list.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: { absolute: `${frTitle(p)} | Toronto Gadgets` },
    description: `${frKind(p)} ${frName(p.name)} (${frSpecs(p).join(", ")}). ${frCondition(p.condition).label}. ${frMoney(p.price)} plus taxes. Garantie de 15 jours. Livraison partout au Canada par Postes Canada.`,
    alternates: { canonical: frPath(p), languages: { "en-CA": `/shop/${p.slug}`, "fr-CA": frPath(p), "x-default": `/shop/${p.slug}` } },
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const p = list.find((x) => x.slug === slug);
  if (!p) notFound();
  const en = productJsonLd(p, "Ordinateurs portables");
  const url = SITE + frPath(p);
  const ld = { ...en, name: frName(p.name), description: frDescription(p), url, inLanguage: "fr-CA", offers: { ...en.offers, url, hasMerchantReturnPolicy: { ...en.offers.hasMerchantReturnPolicy, merchantReturnLink: `${SITE}/fr/garantie` } } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <FrProduct initial={p} ids={list.map((i) => i.id)} />
    </>
  );
}
