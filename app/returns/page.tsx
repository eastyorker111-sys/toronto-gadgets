import type { Metadata } from "next";
import Link from "next/link";
import "../shop/shop.css";
import Icon from "../components/Icon";
export const metadata: Metadata = {
  title: "Warranty & returns | Toronto Gadgets",
  description: "Every device is thoroughly checked and comes with a warranty. 15 days to return a device with a major issue. Email us to arrange a return.",
  alternates: { canonical: "https://torontogadgets.com/returns" },
};
export default function Returns() {
  return (
    <article className="shell quote-page privacy-copy returns-page">
      <p className="eyebrow">ONLINE SHOP</p>
      <h1>Warranty &amp; returns</h1>
      <h2>Checked, with a warranty</h2>
      <p>Every device is thoroughly checked before it’s sold and comes with a warranty.</p>
      <h2>15 days to return for a major issue</h2>
      <p>If a major issue comes up, you have <strong>15 days</strong> from purchase to return the device.</p>
      <p>This doesn’t cover damage after purchase, such as a broken screen or water damage.</p>
      <h2>How to arrange a return</h2>
      <p className="returns-address"><Icon name="chat" size={20} /><span>Email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> or <a href="mailto:sales@torontogadgets.com">sales@torontogadgets.com</a> with your order details, and we’ll arrange the return with you.</span></p>
      <p>Please keep your Square receipt (emailed to you when you paid) and everything that came with the device.</p>
      <h2>See the actual device before you buy</h2>
      <p>Prices are based on each device’s condition. Email <a href="mailto:sales@torontogadgets.com">sales@torontogadgets.com</a> and we’ll send you real photos of the unit.</p>
      <h2>Questions?</h2>
      <p>Call or WhatsApp <a href="tel:+14372376895">+1 (437) 237-6895</a>, or email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a>.</p>
      <p><Link href="/shop" className="text-link">Back to the shop ↗</Link></p>
    </article>
  );
}
