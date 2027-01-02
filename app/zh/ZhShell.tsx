"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Brand from "../components/Brand";
import Icon from "../components/Icon";
import { useCart } from "../lib/cart";
import type { Zh } from "../cart/zh";
// @ts-ignore plain JS module shared with the build scripts
import { pick, ZH_CODE } from "../../shop/chinese.mjs";
/** Chinese header. fr.css hides the English header and footer on these pages. */
export default function ZhHeader({ s }: { s: Zh }) {
  const count = useCart().reduce((n, l) => n + l.quantity, 0);
  const path = usePathname();
  const other: Zh = s === "hans" ? "hant" : "hans";
  const p = (a: string, b: string): string => pick(s, [a, b]);
  const guide = `/languages/chinese-${p("simplified", "traditional")}`;
  useEffect(() => { document.documentElement.lang = ZH_CODE[s]; return () => { document.documentElement.lang = "en"; }; }, [s]);
  return (
    <div className="fr-hdr" role="banner">
      <div className="shell">
        <Link href={guide} className="tg-logo" aria-label={p("Toronto Gadgets 中文首页", "Toronto Gadgets 中文主頁")}><Brand /></Link>
        <nav aria-label={p("主导航", "主選單")}>
          <Link href={`/zh/${s}/laptops`}>{p("笔记本电脑", "手提電腦")}</Link>
          <Link href={`${guide}/repair`}>{p("维修", "維修")}</Link>
          <Link href={`/zh/${s}/warranty`}>{p("保修", "保養")}</Link>
          <Link href={path.replace(`/zh/${s}`, `/zh/${other}`)} hrefLang={ZH_CODE[other]} lang={ZH_CODE[other]}>{p("繁體", "简体")}</Link>
          <Link href="/" hrefLang="en" lang="en">English</Link>
        </nav>
        <Link href={`/zh/${s}/cart`} className="tg-cart" aria-label={p(`购物车，${count} 件`, `購物車，${count} 件`)}><Icon name="bag" size={19} /><span className="t">{p("购物车", "購物車")}</span> <em>{count}</em></Link>
      </div>
    </div>
  );
}
