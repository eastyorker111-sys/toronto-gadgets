import Link from "next/link";
import ZhHeader from "../ZhShell";
import type { Zh } from "../../cart/zh";
// @ts-ignore plain JS module shared with the build scripts
import { pick, SCRIPTS, ZH_CODE } from "../../../shop/chinese.mjs";
import "../../shop/shop.css";
import "../../shop/tools.css";
import "../../shop/product.css";
import "../../fr/fr.css";
import "../zh.css";
export const dynamicParams = false;
export function generateStaticParams() { return (SCRIPTS as Zh[]).map((script) => ({ script })); }
export default async function ZhLayout({ children, params }: { children: React.ReactNode; params: Promise<{ script: string }> }) {
  const s = (await params).script as Zh;
  const p = (a: string, b: string): string => pick(s, [a, b]);
  return (
    <div className="fr-site zh-site" lang={ZH_CODE[s]}>
      <ZhHeader s={s} />
      {children}
      <div className="fr-foot" role="contentinfo">
        <div className="shell">
          <p><b>Toronto Gadgets</b>{p("在多伦多检测的笔记本电脑，由加拿大邮政寄到全加拿大。您可以用中文写给我们，我们用简单的英语回复。", "在多倫多檢測的手提電腦，由加拿大郵政寄到全加拿大。您可以用中文寫給我們，我們用簡單英文回覆。")}</p>
          <p><a href="tel:+14372376895">+1 (437) 237-6895</a><a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a></p>
          <p><Link href={`/zh/${s}/warranty`}>{p("保修和退货", "保養及退貨")}</Link><Link href={`/zh/${s}/terms`}>{p("销售条款", "銷售條款")}</Link><Link href="/privacy" hrefLang="en">{p("隐私政策（英文）", "私隱政策（英文）")}</Link><Link href="/languages">{p("其他语言", "其他語言")}</Link></p>
          <p className="fine">{p("Toronto Gadgets 是独立经销商，与所售品牌没有关联，也未获其授权或赞助。品牌和产品名称归各自所有者所有，仅用于说明产品。", "Toronto Gadgets 是獨立經銷商，與所售品牌沒有關聯，亦未獲其授權或贊助。品牌和產品名稱歸各自擁有者所有，只用於說明產品。")} © {new Date().getFullYear()} Toronto Gadgets, East Yorker Corp, Toronto, Ontario, Canada.</p>
        </div>
      </div>
    </div>
  );
}
