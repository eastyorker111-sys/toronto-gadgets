"use client";
import Image from "next/image";
import Link from "next/link";
import { grade, money, photo, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import type { Zh } from "../cart/zh";
// @ts-ignore plain JS module shared with the build scripts
import { pick, zhCondition, zhKind, zhName, zhPath, zhSpecs } from "../../shop/chinese.mjs";
/** Chinese laptop cards with live prices. Only items that have a Chinese page are listed. */
export default function ZhList({ s, ids, limit }: { s: Zh; ids: string[]; limit?: number }) {
  const { items } = useLiveShop();
  const list = items.filter((i) => ids.includes(i.id) && i.stock > 0).sort((a, b) => a.price - b.price).slice(0, limit);
  return <section className="shell tg-grid four">{list.map((p) => <Card key={p.id} s={s} p={p} />)}</section>;
}
function Card({ s, p }: { s: Zh; p: ShopItem }) {
  const img = photo(p), href = zhPath(s, p);
  return (
    <article className="tg-card">
      <Link href={href} prefetch={false} className={`im ${img.float ? "fl" : img.placeholder ? "ph" : img.cover ? "cv" : "bl"}`} tabIndex={-1} aria-hidden="true">
        {img.src.startsWith("/") ? <Image src={img.src} width={600} height={600} alt="" sizes="(max-width:760px) 45vw, 300px" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={img.src} alt="" loading="lazy" />}
      </Link>
      <span className={`tg-chip ${grade(p.condition).tone} ch`}>{zhCondition(p.condition, s).label}</span>
      <div className="meta">
        <p className="cat">{zhKind(p, s)}</p>
        <h3><Link href={href} prefetch={false}>{zhName(p.name, s)}</Link></h3>
        <p className="sp">{zhSpecs(p, s).slice(0, 3).join(" · ")}</p>
        <p className="stk"><span className="tg-dot" />{pick(s, ["多伦多现货", "多倫多現貨"])}</p>
        <div className="row"><span className="pr">{money(p.price)}</span><Link className="ask" href={href} prefetch={false}>{pick(s, ["查看", "查看"])} →</Link></div>
      </div>
    </article>
  );
}
