"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { addToCart } from "../lib/cart";
import { grade, money, photo, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import { cartLineFor } from "../shop/ProductCard";
import Icon from "../components/Icon";
import { zhUpgrade, type Zh } from "../cart/zh";
import UpgradePicker, { type Upgrade } from "../shop/UpgradePicker";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { pickUpgrades } from "../../shop/upgrades.mjs";
import ZhList from "./ZhList";
// @ts-ignore plain JS module shared with the build scripts
import { pick, zhCondition, zhFacts, zhKind, zhName, zhNote, zhSpecs, zhTitle, zhUse } from "../../shop/chinese.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { galleryOf } from "../../shop/sku-gallery.mjs";
// @ts-ignore plain JS module shared with the Worker
import { CLASSES, TRANSIT, shipClass } from "../../shop/shipping.mjs";
const days = (zone: string) => (TRANSIT as Record<string, number[]>)[zone].join("–");
const TESTS: [string, string][] = [["开机", "開機"], ["屏幕", "螢幕"], ["键盘和触控板", "鍵盤及觸控板"], ["电池健康度", "電池健康度"], ["接口和充电", "連接埠及充電"], ["Wi-Fi 和蓝牙", "Wi-Fi 及藍牙"], ["扬声器和麦克风", "喇叭及麥克風"], ["清洁和重置", "清潔及重設"]];
export default function ZhProduct({ s, initial, ids }: { s: Zh; initial: ShopItem; ids: string[] }) {
  const { items } = useLiveShop();
  const t = (a: string, b: string): string => pick(s, [a, b]);
  const p = items.find((i) => i.id === initial.id) || initial;
  const [added, setAdded] = useState(false);
  const [wanted, setWanted] = useState<string[]>([]);
  const ups: { list: Upgrade[]; price: number } = pickUpgrades(p, wanted);
  const [shot, setShot] = useState(0);
  const gallery: string[] = galleryOf(p.sku);
  const img = shot > 0 && gallery[shot] ? { ...photo(p), src: gallery[shot], float: true } : photo(p);
  const c: { label: string; text: string; tested: boolean } = zhCondition(p.condition, s);
  const g = grade(p.condition);
  const facts = zhFacts(p, s) as [string, string][];
  const rates = CLASSES[shipClass(p.category) as keyof typeof CLASSES].rates;
  const add = () => { addToCart({ ...cartLineFor(p), upgrades: ups.list.map((u) => u.key) }, 1, p.stock); setAdded(true); };
  return (
    <div className="shell tg-pdp-wrap">
      <nav className="breadcrumbs" aria-label={t("页面路径", "頁面路徑")}><Link href={`/zh/${s}/laptops`}>{t("笔记本电脑", "手提電腦")}</Link><span>/</span><span>{zhName(p.name, s)}</span></nav>
      <section className="tg-pdp">
        <div className="gal">
          <div className={`main ${img.float ? "fl" : img.placeholder ? "ph" : img.cover ? "cv" : "bl"} pc`}>
            {img.src.startsWith("/") ? <Image src={img.src} width={1200} height={1000} alt={zhTitle(p, s)} priority sizes="(max-width:860px) 100vw, 55vw" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={img.src} alt={zhTitle(p, s)} />}
            <span className={`tg-chip ${g.tone} big`}>{c.label}</span>
          </div>
          {gallery.length > 1 && <div className="shots" role="group" aria-label={t("图片", "圖片")}>{gallery.map((src, i) => <button key={src} type="button" className={i === shot ? "on" : ""} aria-pressed={i === shot} aria-label={t(`图片 ${i + 1}，共 ${gallery.length} 张`, `圖片 ${i + 1}，共 ${gallery.length} 張`)} onClick={() => setShot(i)}><Image src={src} width={128} height={96} alt="" sizes="96px" /></button>)}</div>}
          <p className="pn"><Icon name="check" size={15} />{img.placeholder ? t("图片稍后补上。", "圖片稍後補上。") : zhNote(p, s) || t("图片显示的是该型号。", "圖片顯示的是該型號。")} <a href={`mailto:info@torontogadgets.com?subject=${encodeURIComponent(`Photos: ${p.name} (${p.sku})`)}`}>{t("发电邮索取这台机器的实拍照片", "發電郵索取這部機的實拍相片")}</a></p>
        </div>
        <div className="info">
          <p className="eb">{zhKind(p, s)} · {p.sku}</p>
          <h1>{zhName(p.name, s)}</h1>
          <p className="blurb">{zhUse(p, s)}</p>
          <p className="sp">{zhSpecs(p, s).join(" · ")}</p>
          <div className="price"><b aria-live="polite">{money(p.price + ups.price)}</b><span>{t("加元，另加税", "加元，另加稅")}{ups.price ? t("，含升级：", "，已包括升級：") + ups.list.map((u) => zhUpgrade(u.label, s)).join("，") : ""}</span></div>
          {p.stock > 0 && <UpgradePicker p={p} lang={s} chosen={wanted} onChange={(k) => { setWanted(k); setAdded(false); }} />}
          {p.stock ? (<>
            <div className="buy"><button type="button" className={added ? "tg-btn added" : "tg-btn"} onClick={add}>{added ? <><Icon name="check" size={18} /> {t("已加入购物车", "已加入購物車")}</> : t("加入购物车", "加入購物車")}</button></div>
            {added && <Link className="tg-btn ghost full" href={`/zh/${s}/cart`}>{t("查看购物车并付款", "查看購物車並付款")} →</Link>}
            <p className="stk"><span className="tg-dot" />{t("多伦多现货。可追踪邮寄，或免费自取。15 天保修。", "多倫多現貨。可追蹤郵寄，或免費自取。15 天保養。")}</p>
          </>) : (<>
            <p className="stk out">{t("已售出", "已售出")}</p>
            <a className="tg-btn ghost full" href={`https://wa.me/14372376895?text=${encodeURIComponent(t(`您好，我想找一台 ${p.name}。`, `您好，我想找一部 ${p.name}。`))}`} target="_blank" rel="noopener noreferrer">{t("请我们帮您找一台", "請我們幫您找一部")} →</a>
          </>)}
          <p className="biz">{t("键盘是英文还是法文布局？购买前可以先问我们。", "鍵盤是英文還是法文配置？購買前可以先問我們。")} <Link href={`/shop/${p.slug}`} hrefLang="en">{t("查看英文页面", "查看英文頁面")}</Link></p>
        </div>
      </section>
      {facts.length > 0 && <dl className={`pdp-tiles n${facts.length}`} aria-label={t("配置", "規格")}>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b></dd></div>)}</dl>}
      <section className="pdp-know">
        <div className="meter">
          <div className="mt"><span>{t("成色", "狀況")}</span><b className={g.tone}>{c.label}</b></div>
          <div className="bars" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= g.level ? `on ${g.tone}` : ""} />)}</div>
          <p>{c.text}</p>
        </div>
        <div className="perks">
          <div><Icon name="truck" size={22} /><span><b>{t("加拿大邮政，附追踪号码", "加拿大郵政，附追蹤號碼")}</b>{t(
            `安大略省和魁北克省 ${money(rates.near)}，其他省份 ${money(rates.far)}，育空和西北地区 ${money(rates.north)}，努纳武特 ${money(rates.nunavut)}，另加税。可能需要签收。从多伦多寄出，通常 1 个工作日内发货；之后到安省和魁省约 ${days("near")} 个工作日，其他省份约 ${days("far")} 个工作日。`,
            `安大略省及魁北克省 ${money(rates.near)}，其他省份 ${money(rates.far)}，育空及西北地區 ${money(rates.north)}，努納武特 ${money(rates.nunavut)}，另加稅。可能需要簽收。由多倫多寄出，通常 1 個工作天內發貨；之後到安省及魁省約 ${days("near")} 個工作天，其他省份約 ${days("far")} 個工作天。`)}</span></div>
          <div><Icon name="pin" size={22} /><span><b>{t("多伦多免费自取", "多倫多免費自取")}</b>{t("需要预约", "需要預約")}</span></div>
          <div><Icon name="shield" size={22} /><span><b>{t("15 天保修", "15 天保養")}</b>{t("如有重大故障，我们维修、更换或退款。", "如有重大故障，我們維修、更換或退款。")} <Link href={`/zh/${s}/warranty`}>{t("查看详情", "查看詳情")}</Link></span></div>
          <div><Icon name="card" size={22} /><span><b>{t("Square 安全付款", "Square 安全付款")}</b>{t("银行卡、Apple Pay 或 Google Pay", "信用卡或扣帳卡、Apple Pay 或 Google Pay")}</span></div>
        </div>
      </section>
      <section className="tg-more"><div>
        <h2>{c.tested ? t("我们检测了什么", "我們檢測了甚麼") : t("您会收到什么", "您會收到甚麼")}</h2>
        <p>{c.tested ? t("难的部分由我们来做，您不用猜。这台机器经过人工检测。", "難的部分由我們來做，您不用猜。這部機經過人手檢測。") : t("机器在寄出前经我们检查，并有我们的 15 天保修。", "機器在寄出前經我們檢查，並有我們的 15 天保養。")}</p>
        {c.tested && <ul className="checks">{TESTS.map((x) => <li key={x[0]}><Icon name="check" size={16} />{pick(s, x)}</li>)}</ul>}
        <p>{t("这项保修由我们提供，不是原厂保修。我们不包括、也不保证有原厂保修。", "這項保養由我們提供，不是原廠保養。我們不包括、亦不保證有原廠保養。")}</p>
      </div></section>
      <h2 className="related-title">{t("您可能也喜欢", "您可能也喜歡")}</h2>
      <ZhList s={s} ids={ids.filter((id) => id !== p.id)} limit={4} />
    </div>
  );
}
