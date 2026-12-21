import type { Metadata } from "next";
import Link from "next/link";
import { money, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the build scripts and the worker
import { FAMILIES, familyHeading, familyItems } from "../../shop/families.mjs";
import "../magazine.css";
import "../blog/guides.css";
import "./used.css";

export const metadata: Metadata = {
  title: { absolute: "Shop used laptops by model in Toronto | Toronto Gadgets" },
  description: "ThinkPad, Surface, Dell Precision, Latitude, HP ZBook, EliteBook and MacBook Pro, tested and graded in Toronto. See what's in stock for each model.",
  alternates: { canonical: "https://torontogadgets.com/used" },
};

type Family = { slug: string; name: string; plural?: string; intro: string };
export default function UsedIndex() {
  const cards = (FAMILIES as Family[]).map((f) => {
    const list = familyItems(f, shopItems) as typeof shopItems;
    return { f, count: list.length, low: list.length ? Math.min(...list.map((i) => i.price)) : 0 };
  });
  return (
    <div className="mag gd used">
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link></nav>
        <h1>Shop by model</h1>
        <p className="gd-dek">Every model we carry, with what&apos;s in stock today. Tested in Toronto, graded, and backed by our 15-day warranty.</p>
      </header>
      <section className="shell us-grid">
        {cards.map(({ f, count, low }) => (
          <Link key={f.slug} href={`/used/${f.slug}`}>
            <h2>{familyHeading(f).replace(/^Used /, "")}</h2>
            <p>{f.intro}</p>
            <span>{count ? `${count} in stock · from ${money(low)}` : "Set a price watch"} →</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
