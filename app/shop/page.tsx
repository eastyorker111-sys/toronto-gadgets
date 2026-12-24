import Link from "next/link";
import { Suspense } from "react";
import "./shop.css";
import "./tools.css";
import ShopGrid from "./ShopGrid";
import FinderStrip from "../find/FinderStrip";
import RequestStrip from "../request/RequestStrip";
import CompareTray from "../compare/CompareTray";
export const metadata = {
  title: "Shop laptops, audio & accessories in Toronto | Toronto Gadgets",
  description: "Tested & used laptops and workstations, plus new headphones, speakers, chargers, cables and keyboards. Free Toronto pickup or Canada Post tracked shipping across Canada.",
  alternates: { canonical: "/shop" },
};
export default function Shop() {
  return (
    <div className="tg-shop">
      <section className="shell tg-shead">
        <h1>Shop</h1>
        <p>Tested computers and new accessories. Every item is checked by us, comes with our 15-day warranty, and can be picked up free in Toronto or shipped with tracking.</p>
      </section>
      <div className="shell"><FinderStrip /></div>
      <Suspense fallback={<div className="shell tg-grid-wait" />}>
        <ShopGrid />
      </Suspense>
      <div className="shell">
        <RequestStrip />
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
