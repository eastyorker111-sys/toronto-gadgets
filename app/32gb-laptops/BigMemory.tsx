"use client";
// Live list of laptops with 32GB or more, and what that memory costs new.
import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "../shop/ProductCard";
import { money } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import check from "../data/memory-prices.json";
// @ts-ignore plain JS module shared with the tests
import { checkIsFresh, memoryLaptops, priceRange } from "../../shop/memory.mjs";

const dateWords = new Date(`${check.checked}T12:00:00Z`).toLocaleDateString("en-CA", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });
const range = (type: string) => priceRange(check.listings, type) as { low: number; high: number };
const ddr4 = range("DDR4"), ddr5 = range("DDR5");

export default function BigMemory() {
  const { items } = useLiveShop();
  const list = memoryLaptops(items) as typeof items;
  // The page can outlive a price check, so the visitor's own date decides if it still shows.
  const [fresh, setFresh] = useState(checkIsFresh(check.checked) as boolean);
  useEffect(() => setFresh(checkIsFresh(check.checked)), []);
  const low = list[0]?.price;
  const under = list.filter((i) => i.price < ddr5.low).length;

  return (
    <>
      {fresh && low && (
        <section className="shell bm-prices" id="memory-prices">
          <div className="bm-two">
            <div><small>New 32GB laptop memory, DDR5, on its own</small><b>{money(ddr5.low)} to {money(ddr5.high)}</b><p>Five listings on {check.source}, {dateWords}</p></div>
            <div className="ours"><small>Our laptops with 32GB or more inside</small><b>from {money(low)}</b><p>The whole laptop, tested, with a 15-day warranty</p></div>
          </div>
          {under > 0 && <p className="bm-say">{under === 1 ? "One of our laptops costs" : `${under} of our laptops cost`} less than the lowest DDR5 price on the list below. To be fair, our lowest-priced ones use DDR4, the older type. New DDR4 was {money(ddr4.low)} to {money(ddr4.high)} for 32GB that day.</p>}
        </section>
      )}
      <section className="shell gd-shop" id="shop">
        <div className="kick"><span>{list.length ? "In stock now, lowest price first" : "None in stock right now"}</span><Link href="/shop?dept=computers">See all computers →</Link></div>
        {list.length > 0
          ? <div className="product-grid">{list.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}</div>
          : <p className="us-empty">Tell us what you need and <Link href="/request">we&apos;ll look for one for you</Link>.</p>}
      </section>
      {fresh && (
        <section className="shell us-compare">
          <div className="kick"><span>What 32GB of laptop memory costs new</span><span>Checked {dateWords}</span></div>
          <div className="gd-table fit">
            <table>
              <thead><tr><th scope="col">Type</th><th scope="col">Memory</th><th scope="col">Price</th></tr></thead>
              <tbody>{check.listings.map((l) => (
                <tr key={l.sku}><th scope="row">{l.type}</th><td><a href={l.url} rel="nofollow noopener" target="_blank">{l.name}</a></td><td>{money(l.price)}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <p className="mag-note">These are examples of listings in stock on {check.source} that day, before tax, and not every price in Canada. Some sellers charge less and some charge more. DDR4 and DDR5 don&apos;t fit in each other&apos;s slots, so check your model before you buy memory.</p>
        </section>
      )}
    </>
  );
}
