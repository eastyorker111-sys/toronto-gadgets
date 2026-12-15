"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { addToCart } from "../lib/cart";
import { catLabel, conditionBadge, money, photo, productHref, type ShopItem } from "../lib/shop";
import Icon from "../components/Icon";
export function cartLineFor(p: ShopItem) {
  return { variationId: p.variationId, id: p.id, slug: p.slug, name: p.name, price: p.price, condition: p.condition, image: photo(p).src };
}
export default function ProductCard({ p, priority, options }: { p: ShopItem; priority?: boolean; options?: ShopItem[] }) {
  const many = (options?.length || 1) > 1;
  const [added, setAdded] = useState(false);
  const img = photo(p);
  const href = productHref(p);
  return (
    <article className="product-card reveal">
      <Link href={href} prefetch={false} className="pimg" tabIndex={-1} aria-hidden="true">
        {img.src.startsWith("/") ? (
          <Image src={img.src} width={600} height={444} alt="" sizes="(max-width:760px) 50vw, (max-width:1000px) 33vw, 290px" priority={priority} className={img.placeholder ? "placeholder" : img.cover ? "cover" : undefined} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img.src} alt="" loading="lazy" />
        )}
        {p.photoNote && <span className="illus">Sample photo</span>}
        {p.condition && <span className={isNew(p) ? "badge new" : "badge"}>{conditionBadge(p.condition)}</span>}
      </Link>
      <div className="pbody">
        <p className="pcat">{catLabel(p.category)}</p>
        <h3><Link href={href} prefetch={false}>{p.name}</Link></h3>
        <p className="spec">{many ? `${options!.length} configurations to choose from` : p.specs.slice(0, 3).join(" · ")}</p>
        <div className="price">{many && <small>from </small>}{money(p.price)}</div>
        <div className={p.stock ? "stock" : "stock out"}>{p.stock ? "In stock · Toronto" : "Sold out"}</div>
        {many ? (
          <Link className="add" href={href} prefetch={false}>Choose an option</Link>
        ) : p.stock ? (
          <button type="button" className={added ? "add added" : "add"} onClick={() => { addToCart(cartLineFor(p), 1, p.stock); setAdded(true); setTimeout(() => setAdded(false), 1800); }}>
            {added ? <><Icon name="check" size={16} /> Added to cart</> : "Add to cart"}
          </button>
        ) : (
          <Link className="add ghost" href={`/contact?mode=custom&item=${encodeURIComponent(p.name)}`}>Ask us to find one</Link>
        )}
      </div>
    </article>
  );
}
const isNew = (p: ShopItem) => p.condition === "New" || p.condition === "Open box";
