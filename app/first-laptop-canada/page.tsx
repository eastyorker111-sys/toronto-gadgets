import Link from "next/link";
import Guide, { guideMetadata } from "./Guide";
import { PAGES } from "./data";
import ProductCard from "../shop/ProductCard";
import CompareTray from "../compare/CompareTray";
import { groupByModel, isTested, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the tests
import { isLaptop, readSpecs } from "../../shop/specs.mjs";
import "../shop/shop.css";
import "../shop/tools.css";

const p = PAGES.find((x) => x.slug === "english")!;
export const metadata = guideMetadata(p);

/** The guide's own advice (16 GB and an SSD), one card per model, lowest price first. */
const picks = groupByModel(shopItems.filter((i) => i.stock > 0 && isTested(i.condition) && isLaptop(i) && (readSpecs(i).ram ?? 0) >= 16))
  .map(({ items }) => ({ p: items[0], options: items })).sort((a, b) => a.p.price - b.p.price).slice(0, 4);

export default function Page() {
  return (
    <Guide p={p}>
      {picks.length > 0 && (
        <section className="shell gd-shop" id="shop">
          <div className="kick"><span>Laptops with 16 GB or more, in stock now</span><Link href="/shop?dept=computers">See all laptops →</Link></div>
          <div className="product-grid">{picks.map(({ p, options }) => <ProductCard key={p.id} p={p} options={options} />)}</div>
          <p className="mag-note">Tested in Toronto · 15-day warranty · free pickup or Canada Post tracked shipping. Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.</p>
        </section>
      )}
      <CompareTray />
    </Guide>
  );
}
