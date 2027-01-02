"use client";
import Image from "next/image";
import Link from "next/link";
import { money, photo, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module shared with the tests
import { eligible, quoteHref } from "./eligible.mjs";

export default function Laptops() {
  const { items } = useLiveShop();
  const list = eligible(items) as ShopItem[];
  if (!list.length) return <p>We don&apos;t have a new laptop in stock today. <Link href="/request">Tell us what you need</Link> and we&apos;ll look for one.</p>;
  return (
    <ul className="sf-list">
      {list.map((p) => {
        const img = photo(p);
        return (
          <li key={p.id}>
            <span className="sf-im">
              {img.src.startsWith("/") ? <Image src={img.src} width={300} height={300} alt="" sizes="140px" />
                // eslint-disable-next-line @next/next/no-img-element
                : <img src={img.src} alt="" loading="lazy" />}
            </span>
            <div>
              <h3><Link href={productHref(p)} prefetch={false}>{p.name}</Link></h3>
              <p>New · {p.specs.join(" · ")}</p>
            </div>
            <p className="sf-price">{money(p.price)}<small>plus tax</small></p>
            <a className="tg-btn" href={quoteHref(p.sku)} aria-label={`Get a written quote for the ${p.name}, ${money(p.price)}`}>Get a written quote</a>
          </li>
        );
      })}
    </ul>
  );
}
