import Image from "next/image";
import Link from "next/link";
import { grade, money, photo, productHref, type ShopItem } from "../lib/shop";
/** A product floating on the page: picture, grade, name, price. The whole tile is the link. */
export default function Tile({ p, priority, note }: { p: ShopItem; priority?: boolean; note?: string }) {
  const g = grade(p.condition), img = photo(p);
  return (
    <Link className="tile" href={productHref(p)} prefetch={false}>
      <span className="im">
        {img.src.startsWith("/")
          ? <Image src={img.src} width={600} height={600} alt="" priority={priority} sizes="(max-width:760px) 50vw, 300px" />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={img.src} alt="" loading="lazy" />}
      </span>
      {p.condition && <span className={`tg-chip ${g.tone}`}>{g.label}</span>}
      <b className="nm">{p.name}</b>
      <small>{note || p.specs.slice(0, 3).join(" · ")}</small>
      <strong>{money(p.price)}</strong>
    </Link>
  );
}
