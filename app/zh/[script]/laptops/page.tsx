import type { Metadata } from "next";
import { shopItems } from "../../../lib/shop";
import { shopLangs } from "../../../lib/alternates";
import type { Zh } from "../../../cart/zh";
// @ts-ignore plain JS module shared with the build scripts
import { chineseItems, pick } from "../../../../shop/chinese.mjs";
import ZhList from "../../ZhList";
type Props = { params: Promise<{ script: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = (await params).script as Zh;
  return {
    title: { absolute: pick(s, ["多伦多二手笔记本电脑和全新笔记本，寄送全加拿大 | Toronto Gadgets", "多倫多二手手提電腦及全新手提電腦，寄送全加拿大 | Toronto Gadgets"]) },
    description: pick(s, ["在多伦多逐台检测的 ThinkPad、Dell、HP 和 Surface 笔记本电脑，15 天保修。多伦多免费自取，或由加拿大邮政寄到全加拿大，附追踪号码。", "在多倫多逐部檢測的 ThinkPad、Dell、HP 及 Surface 手提電腦（筆記型電腦），15 天保養。多倫多免費自取，或由加拿大郵政寄到全加拿大，附追蹤號碼。"]),
    alternates: { canonical: `/zh/${s}/laptops`, languages: shopLangs },
  };
}
export default async function Laptops({ params }: Props) {
  const s = (await params).script as Zh;
  return (
    <>
      <header className="shell fr-head">
        <h1>{pick(s, ["检测过的笔记本电脑，寄到全加拿大", "檢測過的手提電腦，寄到全加拿大"])}</h1>
        <p>{pick(s, ["二手、已开箱或全新。每台二手电脑都经人工检测，成色如实写明。15 天保修。可在多伦多免费自取，也可由加拿大邮政寄送，附追踪号码。价格为加元，另加税。", "二手、已開盒或全新。每部二手電腦都經人手檢測，狀況如實寫明。15 天保養。可在多倫多免費自取，亦可由加拿大郵政寄送，附追蹤號碼。價錢為加元，另加稅。"])}</p>
      </header>
      <ZhList s={s} ids={chineseItems(shopItems).map((i: { id: string }) => i.id)} />
    </>
  );
}
