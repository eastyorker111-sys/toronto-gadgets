import Link from "next/link";
import "./shop.css";
import ShopGrid from "./ShopGrid";
import Icon from "../components/Icon";
import { shopCategories, shopItems } from "../lib/shop";
export const metadata = {
  title: "Shop laptops & workstations in Toronto | Toronto Gadgets",
  description: "Buy business-grade laptops, workstations and tablets online. New, open box, and tested & used devices in prestige condition. Toronto pickup, GTA delivery and shipping across Canada.",
  alternates: { canonical: "/shop" },
};
export default function Shop() {
  return (
    <>
      <section className="shop-hero">
        <div className="shell">
          <div className="rise">
            <p className="eyebrow">FOR INDIVIDUALS · SHOP OUR INVENTORY</p>
            <h1>Business-grade devices.<br />Ready to buy today.</h1>
            <p>{shopItems.length} ThinkPad, Dell, HP, Surface and MacBook devices in stock in Toronto. New, open box, and tested &amp; used in prestige condition. Prices are based on condition.</p>
          </div>
          <ul className="shop-perks rise">
            <li><Icon name="shield" />Tested before sale</li>
            <li><Icon name="pin" />Free Toronto pickup</li>
            <li><Icon name="truck" />GTA delivery &amp; Canada shipping</li>
            <li><Icon name="card" />Secure Square checkout</li>
          </ul>
        </div>
      </section>
      <ShopGrid categories={shopCategories} />
      <div className="shell">
        <div className="b2b-strip reveal">
          <div><p className="eyebrow">FOR BUSINESSES</p><h2>Buying for a business, or need 5+ units?</h2><p>Get volume pricing and sourcing for any model. Our quote service is unchanged.</p></div>
          <Link className="button" href="/contact">Get a business quote ↗</Link>
        </div>
      </div>
      <section className="trust-band"><div className="shell trust-row">
        <div><Icon name="card" size={22} /><strong>Secure Square checkout</strong>Visa, Mastercard, Amex, Apple Pay, Google Pay. We never see your card.</div>
        <div><Icon name="pin" size={22} /><strong>Pickup or delivery</strong>Free Toronto pickup by appointment. GTA delivery $15. Canada shipping $20.</div>
        <div><Icon name="shield" size={22} /><strong>Checked, with a warranty</strong>15 days to return for a major issue. Email us to arrange it. <a href="/returns">Details</a></div>
        <div><Icon name="chat" size={22} /><strong>Real help</strong>WhatsApp, phone or email before and after you buy.</div>
      </div></section>
    </>
  );
}
