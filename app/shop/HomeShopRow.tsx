import Link from "next/link";
import ProductCard from "./ProductCard";
import { shopItems } from "../lib/shop";
const FEATURED = ["dell-pro-16-plus", "lenovo-thinkpad-t14-gen-4", "microsoft-surface-pro-8", "hp-zbook-power-g9"];
export default function HomeShopRow() {
  const inStock = shopItems.filter((p) => p.stock && (p.localImage || p.image));
  const picks = [...FEATURED.map((s) => inStock.find((p) => p.slug === s)).filter((p): p is (typeof shopItems)[0] => !!p), ...inStock].filter((p, i, a) => a.indexOf(p) === i).slice(0, 4);
  if (!picks.length) return null;
  return (
    <section className="shell home-shop">
      <div className="section-heading">
        <div><p className="eyebrow">FOR INDIVIDUALS · TORONTO GADGETS SHOP</p><h2>Ready to buy today.</h2></div>
        <p>New, open box, and tested &amp; used devices in prestige condition, with fixed prices. Pickup in Toronto, GTA delivery or shipping in Canada. <Link href="/shop">Shop all {shopItems.length} ↗</Link></p>
      </div>
      <div className="product-grid">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}
