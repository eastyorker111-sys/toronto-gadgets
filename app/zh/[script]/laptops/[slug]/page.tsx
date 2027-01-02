import { notFound } from "next/navigation";
import { money, shopItems, type ShopItem } from "../../../../lib/shop";
import { laptopLangs } from "../../../../lib/alternates";
import type { Zh } from "../../../../cart/zh";
import ZhProduct from "../../../ZhProduct";
// @ts-ignore plain JS module shared with the build scripts
import { SITE, ZH_CODE, chineseItems, pick, zhCondition, zhDescription, zhKind, zhName, zhPath, zhSpecs, zhTitle } from "../../../../../shop/chinese.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { productJsonLd } from "../../../../../shop/google.mjs";
const list: ShopItem[] = chineseItems(shopItems);
export const dynamicParams = false;
export function generateStaticParams() { return list.map((p) => ({ slug: p.slug })); }
type Props = { params: Promise<{ script: string; slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { script, slug } = await params;
  const s = script as Zh, p = list.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: { absolute: `${zhTitle(p, s)} | Toronto Gadgets` },
    description: `${zhName(p.name, s)} ${zhKind(p, s)}（${zhSpecs(p, s).join("，")}）。${zhCondition(p.condition, s).label}。${money(p.price)} ${pick(s, ["加元，另加税。15 天保修。多伦多自取或寄送全加拿大。", "加元，另加稅。15 天保養。多倫多自取或寄送全加拿大。"])}`,
    alternates: { canonical: zhPath(s, p), languages: laptopLangs(p.slug) },
  };
}
export default async function Page({ params }: Props) {
  const { script, slug } = await params;
  const s = script as Zh, p = list.find((x) => x.slug === slug);
  if (!p) notFound();
  const en = productJsonLd(p, pick(s, ["笔记本电脑", "手提電腦"]));
  const url = SITE + zhPath(s, p);
  const ld = { ...en, name: zhName(p.name, s), description: zhDescription(p, s), url, inLanguage: ZH_CODE[s], offers: { ...en.offers, url, hasMerchantReturnPolicy: { ...en.offers.hasMerchantReturnPolicy, merchantReturnLink: `${SITE}/zh/${s}/warranty` } } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ZhProduct s={s} initial={p} ids={list.map((i) => i.id)} />
    </>
  );
}
