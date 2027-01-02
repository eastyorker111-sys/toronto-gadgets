import Link from "next/link";
import CookieLink from "./CookieLink";
import Image from "next/image";
import Icon from "./Icon";
import { contactLinks } from "../data/contact";
import { hasChannel } from "./WhatsAppFollow";
// @ts-ignore plain JS module
import { REVIEW_URL } from "../../shop/review.mjs";
import { DEPARTMENTS } from "../lib/shop";
export default function Footer() {
  return (
    <footer className="tg-foot">
      <div className="shell">
        <div className="cols">
          <div className="about">
            <Link href="/" aria-label="Toronto Gadgets home" className="sym">
              <Image src="/brand/tg-symbol.png" width={663} height={522} alt="" />
            </Link>
            <p>Tested tech for home and business, plus phone, laptop, Mac and desktop repairs. We proudly serve Toronto and all of Canada.</p>
            <p className="contact">
              <a href="tel:+14372376895">+1 (437) 237-6895</a>
              <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a>
              <a href={contactLinks.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a>
              {hasChannel && <a href={contactLinks.whatsAppChannel} target="_blank" rel="noopener noreferrer">WhatsApp channel ↗</a>}
            </p>
          </div>
          <div>
            <h2>Shop</h2>
            <Link href="/shop">Everything</Link>
            {DEPARTMENTS.map((d) => <Link key={d.key} href={`/shop?dept=${d.key}`}>{d.label}</Link>)}
            <Link href="/used">Used laptops</Link>
            <Link href="/school-laptops">Laptops by school program</Link>
            <Link href="/request">Find it for me</Link>
            <Link href="/student-funding">Student funding quotes</Link>
            <Link href="/cart">Cart</Link>
          </div>
          <div>
            <h2>Repairs</h2>
            <Link href="/repairs">All repairs &amp; upgrades</Link>
            <Link href="/repairs/laptop-phone-repair-east-york">Repairs in East York</Link>
            <Link href="/repairs/cell-phone-repair-toronto">Phone repair</Link>
            <Link href="/repairs/iphone-repair-toronto">iPhone repair</Link>
            <Link href="/repairs/samsung-phone-repair-toronto">Samsung repair</Link>
            <Link href="/repairs/ipad-repair-toronto">iPad &amp; tablet repair</Link>
            <Link href="/repairs/laptop-repair-toronto">Laptop repair</Link>
            <Link href="/repairs/macbook-repair-toronto">MacBook repair</Link>
            <Link href="/repairs/computer-repair-toronto">Computer &amp; desktop repair</Link>
            <Link href="/repairs/ssd-ram-upgrade-toronto">RAM &amp; SSD upgrades</Link>
            <Link href="/repairs/data-recovery-toronto">Data recovery</Link>
            <Link href="/repairs/house-call-repair-toronto">House calls &amp; pick-up</Link>
            <Link href="/repairs/house-calls-for-seniors-toronto">House calls for seniors</Link>
            <Link href="/repairs/schools-and-clinics-toronto">Schools &amp; clinics</Link>
            <Link href="/repair-or-replace">Repair or replace?</Link>
          </div>
          <div>
            <h2>Help</h2>
            <Link href="/contact">Contact us</Link>
            <Link href="/models">Laptop specs</Link>
            <Link href="/powerful-laptops">Powerful laptops by work</Link>
            <Link href="/software">Will it run my software?</Link>
            <Link href="/languages">Other languages</Link>
            <Link href="/first-laptop-canada">New to Canada?</Link>
            <Link href="/returns">Warranty &amp; returns</Link>
            <Link href="/terms#shipping">Shipping</Link>
            <Link href="/blog/tested-and-used-grades-explained">Grades explained</Link>
            <Link href="/blog">Buying guides</Link>
            <Link href="/laptop-of-the-day">Laptop of the day</Link>
            <Link href="/updates">Updates</Link>
            <Link href="/price-report">Price report</Link>
            <Link href="/videos">Short videos</Link>
            <Link href="/terms">Terms of sale</Link>
            <Link href="/privacy">Privacy</Link>
            <CookieLink />
          </div>
          <div>
            <h2>Business</h2>
            <Link href="/contact#business">Get a quote</Link>
            <Link href="/windows-10-cost">Windows 10 cost checker</Link>
            <Link href="/contact?mode=custom#business">Request your own item</Link>
            <Link href="/private-ai-laptops">Private AI laptops</Link>
            <Link href="/office-computer-care">Monthly office care</Link>
            <Link href="/laptops-for-it-companies">Laptops for IT companies</Link>
            <Link href="/universities">Universities &amp; colleges</Link>
            <Link href="/groups">Store link for staff &amp; members</Link>
            <Link href="/services">Sourcing services</Link>
            <Link href="/sell-laptops-toronto">Sell us your old computers</Link>
            <Link href="/repairs#business">IT setup &amp; storage</Link>
            <Link href="/laptops">Business catalogue</Link>
            <Link href="/tg-networking">TG Networking</Link>
            <Link href="/partners">Partner links</Link>
            <Link href="/about">About us</Link>
          </div>
        </div>
        <div className="gmap">
          <p><strong>Spread the love.</strong> We put real effort into every device, and we’d like that effort to speak for itself. Bought from us, or had something fixed? Tell others how it went.</p>
          <a className="tg-btn" href={REVIEW_URL} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={20} />Review us on Google</a>
          <a className="see" href={contactLinks.googleMaps} target="_blank" rel="noopener noreferrer">See us on Google Maps ↗</a>
        </div>
        <p className="big" aria-hidden="true">Toronto Gadgets</p>
        <p className="disclaimer">
          Toronto Gadgets is an independent reseller. We are not affiliated with, authorized by, sponsored by or endorsed by Apple, Dell, Lenovo, HP, Microsoft, Google, Samsung, Sony, JBL, Logitech, Corsair, Belkin, LG, Fitbit, TP-Link, Best Buy or any other brand we sell. All brand names, product names and trademarks belong to their owners and are used only to describe the products we sell.
        </p>
        <div className="bottom">
          <span>© {new Date().getFullYear()} Toronto Gadgets · Trade name of East Yorker Corp</span>
          <span>Toronto, Ontario, Canada</span>
        </div>
      </div>
    </footer>
  );
}
