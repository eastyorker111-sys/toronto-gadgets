"use client";
import Image from "next/image";
import Link from "next/link";
import { grade, photo, type ShopItem } from "../../lib/shop";
import { useLiveShop } from "../../lib/useLiveShop";
import { frMoney } from "../money";
// @ts-ignore plain JS module shared with the build scripts
import { frCondition, frKind, frName, frPath, frSpecs } from "../../../shop/french.mjs";
/** French laptop cards with live prices. Only items that have a French page are listed. */
export default function FrList({ ids, limit }: { ids: string[]; limit?: number }) {
  const { items } = useLiveShop();
  const list = items.filter((i) => ids.includes(i.id) && i.stock > 0).sort((a, b) => a.price - b.price).slice(0, limit);
  return <section className="shell tg-grid four">{list.map((p) => <Card key={p.id} p={p} />)}</section>;
}
function Card({ p }: { p: ShopItem }) {
  const img = photo(p), href = frPath(p);
  return (
    <article className="tg-card">
      <Link href={href} prefetch={false} className={`im ${img.float ? "fl" : img.placeholder ? "ph" : img.cover ? "cv" : "bl"}`} tabIndex={-1} aria-hidden="true">
        {img.src.startsWith("/") ? <Image src={img.src} width={600} height={600} alt="" sizes="(max-width:760px) 45vw, 300px" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={img.src} alt="" loading="lazy" />}
      </Link>
      <span className={`tg-chip ${grade(p.condition).tone} ch`}>{frCondition(p.condition).label}</span>
      <div className="meta">
        <p className="cat">{frKind(p)}</p>
        <h3><Link href={href} prefetch={false}>{frName(p.name)}</Link></h3>
        <p className="sp">{frSpecs(p).slice(0, 3).join(" · ")}</p>
        <p className="stk"><span className="tg-dot" />En stock à Toronto</p>
        <div className="row"><span className="pr">{frMoney(p.price)}</span><Link className="ask" href={href} prefetch={false}>Voir →</Link></div>
      </div>
    </article>
  );
}
