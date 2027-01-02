import type { Metadata } from "next";
import Link from "next/link";
import Icon from "../../../components/Icon";
import { warrantyLangs } from "../../../lib/alternates";
import type { Zh } from "../../../cart/zh";
// @ts-ignore plain JS module shared with the build scripts
import { pick } from "../../../../shop/chinese.mjs";
type Props = { params: Promise<{ script: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = (await params).script as Zh;
  return {
    title: { absolute: pick(s, ["保修和退货 | Toronto Gadgets", "保養及退貨 | Toronto Gadgets"]) },
    description: pick(s, ["每件商品出售前都经过检查，并有 Toronto Gadgets 15 天保修。需要退货请写信给我们。", "每件貨品出售前都經過檢查，並有 Toronto Gadgets 15 天保養。需要退貨請寫信給我們。"]),
    alternates: { canonical: `/zh/${s}/warranty`, languages: warrantyLangs },
  };
}
const YES: [string, string][] = [
  ["任何设备：开不了机，或充不了电。", "任何設備：開不到機，或充不到電。"],
  ["笔记本电脑、平板、手机和台式机：屏幕、键盘、触控板、Wi-Fi、接口、扬声器或存储停止工作。", "手提電腦、平板、手機及桌上電腦：螢幕、鍵盤、觸控板、Wi-Fi、連接埠、喇叭或儲存裝置停止運作。"],
  ["耳机、充电器、数据线和其他配件：无法正常使用，例如没有声音、不能充电或无法连接。", "耳機、充電器、傳輸線及其他配件：無法正常使用，例如沒有聲音、不能充電或無法連接。"]];
const NO: [string, string][] = [
  ["购买后的摔落、进水或其他损坏，例如屏幕破裂。", "購買後的跌落、入水或其他損壞，例如螢幕破裂。"],
  ["与所写成色等级相符的外观磨损。", "與所寫狀況等級相符的外觀磨損。"],
  ["电池的正常老化。", "電池的正常老化。"], ["软件问题或病毒。", "軟件問題或病毒。"], ["改变主意。", "改變主意。"]];
export default async function Warranty({ params }: Props) {
  const s = (await params).script as Zh;
  const p = (a: string, b: string): string => pick(s, [a, b]);
  return (
    <article className="shell quote-page privacy-copy returns-page">
      <p className="eyebrow">{p("网上商店", "網上商店")}</p>
      <h1>{p("保修和退货", "保養及退貨")}</h1>
      <h2>{p("出售前检查", "出售前檢查")}</h2>
      <p>{p("每台电脑上架前都由我们的团队检查和测试。全新配件以未拆封或未使用的状态出售。每个商品页面都写明真实状况：全新、已开箱，或经检测的二手（A 级成色极佳、B 级成色良好、C 级成色一般）。", "每部電腦上架前都由我們的團隊檢查和測試。全新配件以未拆封或未使用的狀態出售。每個貨品頁面都寫明真實狀況：全新、已開盒，或經檢測的二手（A 級狀況極佳、B 級狀況良好、C 級狀況一般）。")}</p>
      <h2>{p("我们的 15 天保修", "我們的 15 天保養")}</h2>
      <p>{p("每件商品都有 ", "每件貨品都有 ")}<strong>{p("Toronto Gadgets 15 天保修", "Toronto Gadgets 15 天保養")}</strong>{p("。如有重大故障，请在收货或自取后 ", "。如有重大故障，請在收貨或自取後 ")}<strong>{p("15 天内", "15 天內")}</strong>{p("写信给我们，我们会维修、更换或退款。", "寫信給我們，我們會維修、更換或退款。")}</p>
      <div className="wty">
        <section className="wty-yes"><h3>{p("保修范围内", "保養範圍內")}</h3><ul>{YES.map((t) => <li key={t[0]}><Icon name="check" size={16} /><span>{pick(s, t)}</span></li>)}</ul></section>
        <section className="wty-no"><h3>{p("不在保修范围内", "不在保養範圍內")}</h3><ul>{NO.map((t) => <li key={t[0]}><Icon name="minus" size={16} /><span>{pick(s, t)}</span></li>)}</ul></section>
      </div>
      <p>{p("这项保修由我们提供，不是原厂保修。它不限制消费者保护法赋予您的权利。", "這項保養由我們提供，不是原廠保養。它不限制消費者保障法例賦予您的權利。")}</p>
      <h2>{p("怎样安排退货", "怎樣安排退貨")}</h2>
      <p>{p("请把订单资料发到 ", "請把訂單資料發到 ")}<a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a>{p("，我们会跟您安排退货。请保留 Square 收据（付款时发到您的电邮）和随机附带的所有物品。", "，我們會跟您安排退貨。請保留 Square 收據（付款時發到您的電郵）及隨機附送的所有物品。")}</p>
      <h2>{p("购买前先看实物", "購買前先看實物")}</h2>
      <p>{p("价格取决于每台机器的成色，有些图片是该型号的图片。写信给我们，我们会把实拍照片发给您。", "價錢取決於每部機的狀況，有些圖片是該型號的圖片。寫信給我們，我們會把實拍相片發給您。")}</p>
      <h2>{p("有问题？", "有問題？")}</h2>
      <p>{p("请致电或用 WhatsApp 联系我们：", "請致電或用 WhatsApp 聯絡我們：")}<a href="tel:+14372376895">+1 (437) 237-6895</a>{p("。我们用简单的英语回复。", "。我們用簡單英文回覆。")}</p>
      <p><Link href={`/zh/${s}/laptops`} className="text-link">{p("返回笔记本电脑", "返回手提電腦")} →</Link></p>
    </article>
  );
}
