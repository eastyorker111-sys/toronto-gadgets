import Link from "next/link";
import Brand from "./Brand";
import catalog from "../data/catalog.json";
import { contactLinks } from "../data/contact";
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <Link href="/" aria-label="Toronto Gadgets home">
              <Brand />
            </Link>
            <p>
              Toronto-based tech for home and business.
              <br />
              Shop our inventory, or get a business quote.
            </p>
          </div>
          <div>
            <h3>Technology</h3>
            {catalog.map((c) => (
              <Link key={c.slug} href={`/${c.slug}`}>
                {c.title}
              </Link>
            ))}
          </div>
          <div>
            <h3>Toronto Gadgets</h3>
            <Link href="/shop">Shop</Link>
            <Link href="/about">About us</Link>
            <Link href="/services">Sourcing services</Link>
            <Link href="/tg-networking">TG Networking</Link>
            <Link href="/blog">Buying guides</Link>
            <Link href="/returns">Warranty &amp; returns</Link>
            <Link href="/terms">Terms of sale</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/contact">Request a quote</Link>
            <Link href="/contact?mode=custom">Request your own item</Link>
          </div>
          <div>
            <h3>Let’s connect</h3>
            <a href="tel:+14372376895">+1 (437) 237-6895</a>
            <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a>
            <p>
              Toronto, Ontario, Canada
            </p>
            <a href={contactLinks.instagram} target="_blank" rel="noopener noreferrer">
              Instagram ↗
            </a>
          </div>
        </div>
        <p className="footer-disclaimer">
          Toronto Gadgets is an independent reseller. We are not affiliated with, authorized by, sponsored by or endorsed by Apple, Dell, Lenovo, HP, Microsoft, Google, Samsung, Sony, JBL, Logitech, Corsair, Belkin, LG, Fitbit, TP-Link, Best Buy or any other brand we sell. All brand names, product names and trademarks belong to their owners and are used only to describe the products we sell.
        </p>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Toronto Gadgets · Trade name of East
            Yorker Corp
          </span>
          <span>Toronto, Ontario, Canada</span>
        </div>
      </div>
    </footer>
  );
}
