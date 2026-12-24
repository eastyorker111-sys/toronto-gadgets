"use client";
import Image from "next/image";
import Link from "next/link";
// @ts-ignore plain JS module shared with the Worker
import { requestHref } from "../../shop/wanted.mjs";
import { useState } from "react";
import { addToCart } from "../lib/cart";
import { catLabel, grade, money, photo, productHref, type ShopItem } from "../lib/shop";
import Icon from "../components/Icon";
import CompareButton from "../compare/CompareButton";
// @ts-ignore plain JS module shared with the tests
import { isComputer } from "../../shop/specs.mjs";
export function cartLineFor(p: ShopItem) {
  return { variationId: p.variationId, id: p.id, slug: p.slug, name: p.name, price: p.price, condition: p.condition, image: photo(p).src };
}
/** Product card: the product floats on the page (no box), with grade, price and a round add button. */
export default function ProductCard({ p, priority, options }: { p: ShopItem; priority?: boolean; options?: ShopItem[] }) {
  const many = (options?.length || 1) > 1;
  const [added, setAdded] = useState(false);
  const img = photo(p);
  const href = productHref(p);
  const g = grade(p.condition);
  const imgClass = img.float ? "fl" : img.placeholder ? "ph" : img.cover ? "cv" : "bl";
  return (
    <article className="tg-card reveal">
      <Link href={href} prefetch={false} className={`im ${imgClass}`} tabIndex={-1} aria-hidden="true">
        {img.src.startsWith("/") ? (
          <Image src={img.src} width={600} height={600} alt="" sizes="(max-width:760px) 45vw, (max-width:1100px) 30vw, 300px" priority={priority} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img.src} alt="" loading="lazy" />
        )}
        {p.photoNote && <span className="illus">Sample photo</span>}
      </Link>
      {p.condition && <span className={`tg-chip ${g.tone} ch`}>{g.label}</span>}
      <div className="meta">
        <p className="cat">{catLabel(p.category)}</p>
        <h3><Link href={href} prefetch={false}>{p.name}</Link></h3>
        <p className="sp">{many ? `${options!.length} configurations` : p.specs.slice(0, 3).join(" · ")}</p>
        <p className={p.stock ? "stk" : "stk out"}>{p.stock ? <><span className="tg-dot" />In stock in Toronto</> : "Sold out"}</p>
        <div className="row">
          <span className="pr">{many && <small>from </small>}{money(p.price)}</span>
          {many ? (
            <Link className="go" href={href} prefetch={false} aria-label={`Choose a configuration of ${p.name}`}><Icon name="arrow" size={18} /></Link>
          ) : p.stock ? (
            <button type="button" className={added ? "go added" : "go"} aria-label={added ? `${p.name} added to cart` : `Add ${p.name} to cart`} onClick={() => { addToCart(cartLineFor(p), 1, p.stock); setAdded(true); setTimeout(() => setAdded(false), 1800); }}>
              <Icon name={added ? "check" : "plus"} size={20} />
            </button>
          ) : (
            <Link className="ask" href={requestHref(p)}>Ask us to find one</Link>
          )}
        </div>
        {isComputer(p) && p.stock > 0 && <CompareButton slug={p.slug} name={p.name} className="cmpb" />}
      </div>
    </article>
  );
}
