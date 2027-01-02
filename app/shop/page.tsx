import { shopLangs } from "../lib/alternates";
import Link from "next/link";
import { Suspense } from "react";
import "./shop.css";
import "./tools.css";
import ShopGrid from "./ShopGrid";
import FinderStrip from "../find/FinderStrip";
import RequestStrip from "../request/RequestStrip";
import { productHref, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the build scripts
import { FAMILIES, familyHeading, familyItems } from "../../shop/families.mjs";
import CompareTray from "../compare/CompareTray";
export const metadata = {
  title: "Laptops for Sale in Toronto: Used Laptops & New Tech | Toronto Gadgets",
  description: "Laptops for sale in Toronto: used ThinkPad, Dell, HP and Surface models we test by hand, plus new headphones, speakers and chargers. 15-day warranty, free pickup or Canada Post tracked shipping across Canada.",
  alternates: { canonical: "/shop", languages: shopLangs },
};
type Family = { slug: string };
const popular = (FAMILIES as Family[]).filter((f) => familyItems(f, shopItems).length > 0);
const everything = [...shopItems].sort((a, b) => a.name.localeCompare(b.name));
// Same model twice in the list: add its specs so each link says which one it is.
const twice = new Set(everything.filter((i, n) => everything[n - 1]?.name === i.name || everything[n + 1]?.name === i.name).map((i) => i.id));
const listName = (i: (typeof everything)[number]) => [i.name, ...(twice.has(i.id) ? i.specs.slice(0, 3) : [])].join(", ") + (i.stock ? "" : " (sold out)");
const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
  { "@type": "ListItem", position: 1, name: "Home", item: "https://torontogadgets.com/" },
  { "@type": "ListItem", position: 2, name: "Laptops and tech for sale", item: "https://torontogadgets.com/shop" },
] };
export default function Shop() {
  return (
    <div className="tg-shop">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <section className="shell tg-shead">
        <h1>Laptops and tech for sale in Toronto</h1>
        <p>We do the hard part: we find good laptops, test them by hand and tell you their real condition. You just pick. Everything comes with our 15-day warranty. Pick it up free in Toronto, or we’ll ship it to you with tracking.</p>
      </section>
      <div className="shell"><FinderStrip /></div>
      <Suspense fallback={<div className="shell tg-grid-wait" />}>
        <ShopGrid />
      </Suspense>
      <div className="shell">
        <RequestStrip />
        <section className="shop-pop"><h2>Used laptops by model</h2><nav aria-label="Used laptops by model">{popular.map((f) => <Link key={f.slug} href={`/used/${f.slug}`} prefetch={false}>{familyHeading(f)}</Link>)}</nav></section>
        <details className="shop-all"><summary>See everything as a simple list</summary><nav aria-label="Everything we sell">{everything.map((i) => <Link key={i.id} href={productHref(i)} prefetch={false}>{listName(i)}</Link>)}</nav></details>
        <div className="tg-b2b reveal">
          <div><p className="eb">For businesses</p><h2>Buying for a team, or need 5+ units?</h2><p>Get volume pricing and sourcing for any model.</p></div>
          <Link className="tg-btn light" href="/contact#business">Get a business quote →</Link>
        </div>
        <p className="reseller-note shop-disclaimer">Toronto Gadgets is an independent reseller. We are not affiliated with, authorized by, sponsored by or endorsed by any brand we sell. All brand names, product names and trademarks belong to their owners and are used only to describe the products. Some product photos are stock images; condition, model and what’s included are always as written in the listing.</p>
      </div>
      <CompareTray />
    </div>
  );
}
