"use client";
import Link from "next/link";
import ProductCard from "../shop/ProductCard";
import { groupByModel, money } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module shared with the tests
import { linuxOf } from "../../shop/linux-ready.mjs";
import type { LinuxModel } from "./LinuxNote";

/** In-stock laptops whose model is on Ubuntu's certified list, with live prices, then the proof for each. */
export default function LinuxStock() {
  const { items } = useLiveShop();
  const rows = groupByModel(items.filter((i) => i.stock > 0 && linuxOf(i)))
    .map((g) => ({ ...g, m: linuxOf(g.items[0]) as LinuxModel }))
    .sort((a, b) => a.items[0].price - b.items[0].price);
  if (!rows.length) return <section className="shell gd-shop" id="stock"><p className="us-empty">None here today. <Link href="/request">Tell us which one you want</Link> and we&apos;ll look for it.</p></section>;
  return (
    <>
      <section className="shell gd-shop" id="stock">
        <div className="kick"><span>Here today, lowest price first</span><Link href="#proof">See the proof for each →</Link></div>
        <div className="product-grid">{rows.map(({ key, items: o }, i) => <ProductCard key={key} p={o[0]} options={o} priority={i < 4} />)}</div>
      </section>
      <section className="shell mg-specs lx-proof" id="proof">
        <h2>Where each one is listed</h2>
        <div className="gd-table">
          <table>
            <thead><tr><th scope="col">Laptop</th><th scope="col">Certified for</th><th scope="col">Ubuntu tested it with</th><th scope="col">Official pages</th></tr></thead>
            <tbody>{rows.map(({ key, items: o, m }) => (
              <tr key={key}>
                <th scope="row">{m.name}<small>from {money(o[0].price)}</small></th>
                <td data-l="Certified for">Ubuntu {m.release}</td>
                <td data-l="Tested with"><span>{m.tested}{m.note && <small>{m.note}</small>}</span></td>
                <td data-l="Official pages"><span><a href={m.ubuntu} rel="noopener" target="_blank" aria-label={`Ubuntu page for ${m.name}`}>Ubuntu</a>{m.redhat && <>, <a href={m.redhat} rel="noopener" target="_blank" aria-label={`Red Hat page for ${m.name}`}>Red Hat</a></>}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <p className="mg-src">Read from Ubuntu&apos;s certified hardware list and Red Hat&apos;s hardware catalogue on January 2, 2027.</p>
      </section>
    </>
  );
}
