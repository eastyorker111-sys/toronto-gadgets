import { warrantyLangs } from "../lib/alternates";
import type { Metadata } from "next";
import Link from "next/link";
import "../shop/shop.css";
import Icon from "../components/Icon";
export const metadata: Metadata = {
  title: "Warranty & returns | Toronto Gadgets",
  description: "Every item is checked before sale and covered by the Toronto Gadgets 15-day warranty. Email us to arrange a return.",
  alternates: { canonical: "https://torontogadgets.com/returns", languages: warrantyLangs },
};
const COVERED = [
  <><b>Any device:</b> it won’t turn on or charge.</>,
  <><b>Laptops, tablets, phones and desktops:</b> the screen, keyboard, trackpad, Wi-Fi, ports, speakers or storage stop working.</>,
  <><b>Headphones, chargers, cables and other accessories:</b> it stops doing its job, like no sound, no charge or no connection.</>,
];
const NOT_COVERED = [
  <>Drops, spills or other damage after purchase, such as a broken screen or water damage.</>,
  <>Cosmetic wear that’s part of the item’s grade.</>,
  <>Normal battery aging.</>,
  <>Software problems or viruses.</>,
  <>A change of mind.</>,
];
export default function Returns() {
  return (
    <article className="shell quote-page privacy-copy returns-page">
      <p className="eyebrow">ONLINE SHOP</p>
      <h1>Warranty &amp; returns</h1>
      <h2>Checked before sale</h2>
      <p>Every computer is inspected and tested by our team before it’s listed. New accessories are sold sealed or unused. Each listing states its true condition: New, Open box, or Tested &amp; used (Excellent, Good or Fair).</p>
      <h2 id="warranty">Our 15-day warranty</h2>
      <p>Every item is covered by the <strong>Toronto Gadgets 15-day warranty</strong>. If it has a major defect, contact us within <strong>15 days</strong> of delivery or pickup and we’ll repair it, replace it or refund you.</p>
      <div className="wty">
        <section className="wty-yes">
          <h3>Covered</h3>
          <ul>{COVERED.map((t, i) => <li key={i}><Icon name="check" size={16} /><span>{t}</span></li>)}</ul>
        </section>
        <section className="wty-no">
          <h3>Not covered</h3>
          <ul>{NOT_COVERED.map((t, i) => <li key={i}><Icon name="minus" size={16} /><span>{t}</span></li>)}</ul>
        </section>
      </div>
      <p>This is our own warranty, not a manufacturer warranty. Your rights under Ontario consumer law are not affected.</p>
      <h2>How to arrange a return</h2>
      <p className="returns-address"><Icon name="chat" size={20} /><span>Email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> with your order details, and we’ll arrange the return with you.</span></p>
      <p>Please keep your Square receipt (emailed to you when you paid) and everything that came with the device.</p>
      <h2>See the actual device before you buy</h2>
      <p>Prices are based on each device’s condition. Email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> and we’ll send you real photos of the unit.</p>
      <h2>Questions?</h2>
      <p>Call or WhatsApp <a href="tel:+14372376895">+1 (437) 237-6895</a>, or email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a>.</p>
      <h2>About our photos</h2>
      <p>Some product photos are stock images. Condition, model and what’s included are always as written in the listing.</p>
      <p><Link href="/shop" className="text-link">Back to the shop →</Link></p>
      <p className="reseller-note">Toronto Gadgets is an independent reseller. We are not affiliated with, authorized by, sponsored by or endorsed by any brand we sell. Brand and product names belong to their owners and are used only to describe the products.</p>
    </article>
  );
}
