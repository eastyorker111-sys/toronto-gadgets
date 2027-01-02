import type { Metadata } from "next";
import Link from "next/link";
import { money } from "../../../lib/shop";
import { termsLangs } from "../../../lib/alternates";
import type { Zh } from "../../../cart/zh";
// @ts-ignore plain JS module shared with the build scripts
import { pick } from "../../../../shop/chinese.mjs";
// @ts-ignore plain JS module shared with the Worker
import { CLASSES } from "../../../../shop/shipping.mjs";
type Props = { params: Promise<{ script: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = (await params).script as Zh;
  return {
    title: { absolute: pick(s, ["销售条款 | Toronto Gadgets", "銷售條款 | Toronto Gadgets"]) },
    description: pick(s, ["在 Toronto Gadgets 网上商店购物的条款：价格、付款、自取、加拿大邮政寄送、成色、保修和退货。", "在 Toronto Gadgets 網上商店購物的條款：價錢、付款、自取、加拿大郵政寄送、狀況、保養及退貨。"]),
    alternates: { canonical: `/zh/${s}/terms`, languages: termsLangs },
  };
}
const ROWS: [[string, string], string][] = [[["配件", "配件"], "small"], [["笔记本电脑、平板、手机", "手提電腦、平板、手機"], "computer"], [["台式机", "桌上電腦"], "desktop"]];
const COLS: [[string, string], string][] = [[["安大略省和魁北克省", "安大略省及魁北克省"], "near"], [["其他省份", "其他省份"], "far"], [["育空和西北地区", "育空及西北地區"], "north"], [["努纳武特", "努納武特"], "nunavut"]];
export default async function Terms({ params }: Props) {
  const s = (await params).script as Zh;
  const p = (a: string, b: string): string => pick(s, [a, b]);
  return (
    <article className="shell quote-page privacy-copy returns-page">
      <p className="eyebrow">{p("网上商店", "網上商店")}</p>
      <h1>{p("销售条款", "銷售條款")}</h1>
      <p>{p("以下条款适用于在 Toronto Gadgets 网上商店的购物。Toronto Gadgets 是 East Yorker Corp 的商业名称，位于加拿大安大略省多伦多。中文为译文，如与", "以下條款適用於在 Toronto Gadgets 網上商店的購物。Toronto Gadgets 是 East Yorker Corp 的商業名稱，位於加拿大安大略省多倫多。中文為譯文，如與")}<Link href="/terms" hrefLang="en">{p("英文条款", "英文條款")}</Link>{p("有出入，请先问我们。", "有出入，請先問我們。")}</p>
      <h2>{p("价格和付款", "價錢及付款")}</h2>
      <p>{p("价格为加元。税款在购物车按送货省份计算：安大略省和多伦多自取为 13% HST，新斯科舍省 14% HST，新不伦瑞克省、纽芬兰与拉布拉多省和爱德华王子岛省 15% HST，其他地区 5% GST。付款在 Square 的安全页面进行，我们看不到您的卡号资料。付款完成后订单才算确认。如果商品售罄或标价有误，我们会联系您并全额退款。", "價錢為加元。稅款在購物車按送貨省份計算：安大略省及多倫多自取為 13% HST，新斯科舍省 14% HST，新不倫瑞克省、紐芬蘭與拉布拉多省及愛德華王子島省 15% HST，其他地區 5% GST。付款在 Square 的安全頁面進行，我們看不到您的卡號資料。付款完成後訂單才算確認。如貨品售罄或標價有誤，我們會聯絡您並全數退款。")}</p>
      <h2>{p("自取和送货", "自取及送貨")}</h2>
      <p>{p("可预约在多伦多免费自取。其他订单由加拿大邮政寄送，全部附追踪号码：寄出时我们会把号码发到您的电邮，通常在 1 个工作日内寄出。电脑、平板和手机可能需要签收。运费（另加税）：", "可預約在多倫多免費自取。其他訂單由加拿大郵政寄送，全部附追蹤號碼：寄出時我們會把號碼發到您的電郵，通常在 1 個工作天內寄出。電腦、平板及手機可能需要簽收。運費（另加稅）：")}</p>
      <table className="ship-rates">
        <thead><tr><th></th>{COLS.map(([l, z]) => <th key={z}>{pick(s, l)}</th>)}</tr></thead>
        <tbody>{ROWS.map(([l, k]) => <tr key={k}><th>{pick(s, l)}</th>{COLS.map(([, z]) => <td key={z}>{money((CLASSES as Record<string, { rates: Record<string, number> }>)[k].rates[z])}</td>)}</tr>)}</tbody>
      </table>
      <p>{p("每台笔记本电脑、平板、手机或台式机单独装箱，按上表收费。配件放在同一箱内不另收运费；如果订单里没有电脑，则按配件运费计算。", "每部手提電腦、平板、手機或桌上電腦獨立裝箱，按上表收費。配件放在同一箱內不另收運費；如訂單內沒有電腦，則按配件運費計算。")}</p>
      <h2>{p("成色", "狀況")}</h2>
      <p>{p("每个商品页面都写明状况：全新（从未使用）、已开箱（未使用的商品），或经检测的二手，分为 A 级成色极佳、B 级成色良好、C 级成色一般。二手商品由我们检查和测试，价格按成色而定。附带的物品以商品页面所写为准。", "每個貨品頁面都寫明狀況：全新（從未使用）、已開盒（未使用的貨品），或經檢測的二手，分為 A 級狀況極佳、B 級狀況良好、C 級狀況一般。二手貨品由我們檢查和測試，價錢按狀況而定。附送的物品以貨品頁面所寫為準。")}</p>
      <h2>{p("图片", "圖片")}</h2>
      <p>{p("有些图片是该型号的图片，可能显示相似的型号或颜色。您收到的是页面所写的准确型号和成色。可发电邮索取实拍照片。", "有些圖片是該型號的圖片，可能顯示相似的型號或顏色。您收到的是頁面所寫的準確型號和狀況。可發電郵索取實拍相片。")}</p>
      <h2>{p("保修和退货", "保養及退貨")}</h2>
      <p>{p("每件商品都有 Toronto Gadgets 15 天保修，涵盖重大故障：维修、更换或退款。购买后的损坏不在范围内。这是我们自己的保修，不是原厂保修；我们不包括、也不保证有原厂保修。详情请看", "每件貨品都有 Toronto Gadgets 15 天保養，涵蓋重大故障：維修、更換或退款。購買後的損壞不在範圍內。這是我們自己的保養，不是原廠保養；我們不包括、亦不保證有原廠保養。詳情請看")}<Link href={`/zh/${s}/warranty`}>{p("保修和退货", "保養及退貨")}</Link>{p("。这些条款不限制消费者保护法赋予您的权利。", "。這些條款不限制消費者保障法例賦予您的權利。")}</p>
      <h2>{p("品牌", "品牌")}</h2>
      <p>{p("Toronto Gadgets 是独立经销商，与所售品牌没有关联，也未获其授权或赞助。", "Toronto Gadgets 是獨立經銷商，與所售品牌沒有關聯，亦未獲其授權或贊助。")}</p>
      <h2>{p("联系我们", "聯絡我們")}</h2>
      <p>{p("对订单有任何问题，请写信到 ", "對訂單有任何問題，請寫信到 ")}<a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a>{p("。我们的", "。我們的")}<Link href="/privacy" hrefLang="en">{p("隐私政策", "私隱政策")}</Link>{p("为英文。", "為英文。")}</p>
    </article>
  );
}
