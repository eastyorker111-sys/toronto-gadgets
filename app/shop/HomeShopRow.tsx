import Link from "next/link";
import Image from "next/image";
import ProductCard from "./ProductCard";
import { DEPARTMENTS, shopItems } from "../lib/shop";
/** Two picks per department so the home page shows the whole range, not only laptops. */
const FEATURED: Record<string, string[]> = {
  computers: ["apple-macbook-pro-14-2021", "lenovo-thinkpad-t14-gen-4"],
  audio: ["google-pixel-buds-pro", "sony-srs-xb100-bluetooth-speaker-light-grey"],
  accessories: ["corsair-k70-core-rgb-mechanical-keyboard", "belkin-boostcharge-power-bank"],
  phones: ["fitbit-blaze-smartwatch", "choetech-smartwatch"],
};
const TILE_IMG: Record<string, string> = {
  computers: "/tg-photos/tgcard-macbook-pro-14.jpg",
  audio: "/tg-photos/sku-TG-063.jpg",
  accessories: "/tg-photos/sku-TG-059.jpg",
  phones: "/tg-photos/sku-TG-086.jpg",
};
export default function HomeShopRow() {
  const inStock = shopItems.filter((p) => p.stock && (p.localImage || p.image));
  const picks = DEPARTMENTS.flatMap((d) => (FEATURED[d.key] || []).map((s) => inStock.find((p) => p.slug === s)))
    .filter((p): p is (typeof shopItems)[0] => !!p);
  return (
    <section className="shell home-shop">
      <div className="section-heading">
        <div><p className="eyebrow">FOR INDIVIDUALS · TORONTO GADGETS SHOP</p><h2>Shop by department.</h2></div>
        <p>Tested laptops and tablets, plus new headphones, speakers, chargers, keyboards and smartwatches, all at fixed prices. Free pickup in Toronto or Canada Post tracked shipping across Canada. <Link href="/shop">Shop everything ↗</Link></p>
      </div>
      <nav className="dept-tiles" aria-label="Shop departments">
        {DEPARTMENTS.map((d) => (
          <Link key={d.key} href={`/shop?dept=${d.key}`} className="dept-tile">
            <span className="dimg"><Image className={TILE_IMG[d.key].includes("tgcard") ? "cover" : undefined} src={TILE_IMG[d.key]} alt="" width={400} height={300} sizes="(max-width:760px) 50vw, 280px" /></span>
            <strong>{d.label}</strong>
            <span>{d.blurb}</span>
          </Link>
        ))}
      </nav>
      {picks.length > 0 && <>
        <h3 className="home-picks-title">Popular right now</h3>
        <div className="product-grid">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </>}
      <p className="sourcing-line">Our stock comes from a range of auctions, retailers and liquidation channels. Every item is checked and tested by us before it goes on sale.</p>
    </section>
  );
}
