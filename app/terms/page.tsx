import { termsLangs } from "../lib/alternates";
import type { Metadata } from "next";
import Link from "next/link";
import "../shop/shop.css";
import { money } from "../lib/shop";
// @ts-ignore plain JS module shared with the Worker
import { CLASSES, ZONES } from "../../shop/shipping.mjs";
export const metadata: Metadata = {
  title: "Terms of sale | Toronto Gadgets",
  description: "Terms for buying from the Toronto Gadgets online shop: prices, payment, pickup and Canada Post shipping, condition, warranty and returns.",
  alternates: { canonical: "https://torontogadgets.com/terms", languages: termsLangs },
};
export default function Terms() {
  return (
    <article className="shell quote-page privacy-copy returns-page">
      <p className="eyebrow">ONLINE SHOP</p>
      <h1>Terms of sale</h1>
      <p>These terms apply to purchases from the Toronto Gadgets online shop. Toronto Gadgets is a trade name of East Yorker Corp, based in Toronto, Ontario, Canada. Business quotes are confirmed separately in each quote.</p>
      <h2>Prices and payment</h2>
      <p>Prices are in Canadian dollars. Tax is added at checkout at the rate of the province we deliver to: 13% HST in Ontario and for Toronto pickup, 14% HST in Nova Scotia, 15% HST in New Brunswick, Newfoundland and Labrador, and PEI, and 5% GST everywhere else. Payment is taken by Square on its own secure checkout page; we never see your card details. Your order is confirmed once payment is complete. If an item sells out or a price is listed in error, we will contact you and refund any payment in full.</p>
      <h2 id="shipping">Pickup and shipping</h2>
      <p>Free pickup in Toronto by appointment. Everything else ships with Canada Post, always with tracking: we email your tracking number when your order ships, usually within 1 business day. Laptops, tablets, phones and desktops may need a signature when they arrive. Shipping prices, plus tax:</p>
      <table className="ship-rates">
        <thead><tr><th></th>{Object.values(ZONES).map((z) => <th key={z.label}>{z.label}</th>)}</tr></thead>
        <tbody>{Object.values(CLASSES).map((c) => <tr key={c.label}><th>{c.label}</th>{Object.keys(ZONES).map((z) => <td key={z}>{money(c.rates[z as keyof typeof c.rates])}</td>)}</tr>)}</tbody>
      </table>
      <p>Each laptop, tablet, phone or desktop ships in its own box at the price above. Accessories ship free in the same box, or at the accessories price when the order has no computer.</p>
      <h2>Condition</h2>
      <p>Every listing states its condition: New (never used), Open box (box opened, item unused) or Tested &amp; used – Grade A Excellent, Grade B Good or Grade C Fair. Used items are checked and tested by us, and prices are based on each item’s condition. What’s included is as written in the listing.</p>
      <h2>Photos</h2>
      <p>Some product photos are stock images and may show a similar model or colour. The item you receive is the exact model and condition described in the listing. Real photos are available by email on request.</p>
      <h2>Warranty and returns</h2>
      <p>Every item is covered by the Toronto Gadgets 15-day warranty: if it has a major defect, contact us within 15 days of pickup or delivery for a repair, replacement or refund. Damage after purchase, such as a broken screen or water damage, is not covered. This is our own warranty, not a manufacturer warranty, and manufacturer warranty is not included or guaranteed. What counts as a major defect, and what isn’t covered, is listed under <Link href="/returns#warranty">Warranty &amp; returns</Link>. Nothing in these terms limits your rights under the Ontario Consumer Protection Act.</p>
      <h2>Brands</h2>
      <p>Toronto Gadgets is an independent reseller. We are not affiliated with, authorized by, sponsored by or endorsed by any brand we sell. Brand and product names belong to their owners and are used only to describe the products.</p>
      <h2>Contact</h2>
      <p>Email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> with any question about an order. How we handle your information is explained in our <Link href="/privacy">privacy policy</Link>.</p>
    </article>
  );
}
