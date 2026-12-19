import Link from "next/link";
import "./shop.css";
import ShopGrid from "./ShopGrid";
import Icon from "../components/Icon";
export const metadata = {
  title: "Shop laptops, audio & accessories in Toronto | Toronto Gadgets",
  description: "Tested & used laptops and workstations, plus new headphones, speakers, chargers, cables and keyboards. Free Toronto pickup or Canada Post tracked shipping across Canada.",
  alternates: { canonical: "/shop" },
};
export default function Shop() {
  return (
    <>
      <section className="shop-hero">
        <div className="shell">
          <div className="rise">
            <p className="eyebrow">FOR INDIVIDUALS · SHOP OUR INVENTORY</p>
            <h1>Tested computers.<br />New accessories.</h1>
            <p>Laptops, tablets and workstations we check and test ourselves, plus new headphones, speakers, chargers, keyboards and smartwatches. Our stock comes from a range of auctions, retailers and liquidation channels, and every item is tested before it goes on sale, with our 15-day warranty.</p>
          </div>
          <ul className="shop-perks rise">
            <li><Icon name="shield" />Checked &amp; tested by us</li>
            <li><Icon name="pin" />Free Toronto pickup</li>
            <li><Icon name="truck" />Canada Post, tracked</li>
            <li><Icon name="card" />Secure Square checkout</li>
          </ul>
        </div>
      </section>
      <ShopGrid />
      <p className="shell reseller-note shop-disclaimer">Toronto Gadgets is an independent reseller. We are not affiliated with, authorized by, sponsored by or endorsed by any brand we sell. All brand names, product names and trademarks belong to their owners and are used only to describe the products. Some product photos are stock images; condition, model and what’s included are always as written in the listing.</p>
      <div className="shell">
        <div className="b2b-strip reveal">
          <div><p className="eyebrow">FOR BUSINESSES</p><h2>Buying for a business, or need 5+ units?</h2><p>Get volume pricing and sourcing for any model. Our quote service is unchanged.</p></div>
          <Link className="button" href="/contact">Get a business quote ↗</Link>
        </div>
      </div>
      <section className="trust-band"><div className="shell trust-row">
        <div><Icon name="card" size={22} /><strong>Secure Square checkout</strong>Visa, Mastercard, Amex, Apple Pay, Google Pay. We never see your card.</div>
        <div><Icon name="pin" size={22} /><strong>Pickup or shipping</strong>Free Toronto pickup by appointment. Canada Post tracked shipping across Canada from $20. <a href="/terms#shipping">Rates</a></div>
        <div><Icon name="shield" size={22} /><strong>Checked, with a warranty</strong>15 days to return for a major issue. Email us to arrange it. <a href="/returns">Details</a></div>
        <div><Icon name="chat" size={22} /><strong>Real help</strong>WhatsApp, phone or email before and after you buy.</div>
      </div></section>
    </>
  );
}
