import Link from "next/link";
import catalog from "./data/catalog.json";
import "./shop/shop.css";
import "./shop/tools.css";
import "./magazine.css";
import Image from "next/image";
import HomeMotion from "./home/HomeMotion";
import FinderStrip from "./find/FinderStrip";
import CompareTray from "./compare/CompareTray";
import TrustBar from "./components/TrustBar";
import ProductCard from "./shop/ProductCard";
import RepairsCard from "./repairs/RepairsCard";
import Icon from "./components/Icon";
import ReviewBand from "./components/ReviewBand";
import { buyerGuides } from "./blog/buyer-guides";
import { DEPARTMENTS, departmentOf, money, shopItems } from "./lib/shop";
const homepageCategories = ["servers", "laptops", "workstations", "network", "storage", "mobile", "peripherals"]
  .flatMap((slug) => catalog.filter((category) => category.slug === slug));
const inStock = shopItems.filter((p) => p.stock > 0);
const fromPrice = (key: string) => {
  const list = inStock.filter((p) => departmentOf(p) === key).map((p) => p.price);
  return list.length ? money(Math.min(...list)) : null;
};
const bySlug = (slug: string) => shopItems.find((p) => p.slug === slug);
/** Cut-out product photos (public/tg-cut) that float in the hero. */
const HERO: { cut: string; slug: string; label: string; x: number; y: number; w: number }[] = [
  { cut: "mbp", slug: "apple-macbook-pro-14-2021", label: "MacBook Pro 14″", x: 10, y: 24, w: 64 },
  { cut: "hp", slug: "sudio-k2-over-ear-headphones-white", label: "Sudio K2", x: 64, y: 0, w: 30 },
  { cut: "watch", slug: "choetech-smartwatch", label: "Smartwatch", x: 72, y: 50, w: 25 },
  { cut: "sony", slug: "sony-srs-xb100-bluetooth-speaker-light-grey", label: "Sony XB100", x: 2, y: 56, w: 18 },
  { cut: "buds", slug: "google-pixel-buds-pro", label: "Pixel Buds Pro", x: 50, y: 72, w: 15 },
  { cut: "spk", slug: "blueseed-portable-bluetooth-speaker", label: "Blueseed", x: 2, y: 6, w: 24 },
];
const INDEX: { key: string; title: string; text: string; cut: string; href: string }[] = [
  { key: "computers", title: "Computers", text: "Laptops, workstations, 2-in-1s and desktops", cut: "mbp16", href: "/shop?dept=computers" },
  { key: "audio", title: "Audio", text: "Headphones, earbuds and speakers", cut: "head2", href: "/shop?dept=audio" },
  { key: "phones", title: "Phones & wearables", text: "Smartwatches, cases and mounts", cut: "fitbit", href: "/shop?dept=phones" },
  { key: "accessories", title: "Accessories", text: "Keyboards, chargers, cables and hubs", cut: "kb", href: "/shop?dept=accessories" },
  { key: "business", title: "IT & business", text: "Servers, networking and appliances by quote", cut: "hub", href: "/contact?mode=custom#business" },
];
const PICKS: [string, string][] = [
  ["apple-macbook-pro-14-2021", "mbp"], ["google-pixel-buds-pro", "buds"], ["lenovo-thinkpad-p53", "p53"], ["sony-srs-xb100-bluetooth-speaker-light-grey", "sony"],
  ["microsoft-surface-pro-9", "spro"], ["belkin-boostcharge-power-bank", "pbank"], ["choetech-smartwatch", "watch"], ["mophie-wireless-charging-base", "charge"],
];
const GUIDES: [string, string][] = [["buy-used-business-laptop-toronto", "lat"], ["tested-and-used-grades-explained", "mbp16"], ["used-surface-pro-buying-guide", "spro"]];
const TESTS = ["Powers on and boots", "Screen and touch", "Keyboard and trackpad", "Battery health", "Ports and charging", "Wi-Fi and Bluetooth", "Speakers and mic", "Cleaned and reset"];
const faqs = [
  [
    "Where does your shop stock come from?",
    "Our stock comes from a range of auctions, retailers and liquidation channels. Every item is checked and tested by us before it goes on sale, and used items are labelled by condition. Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.",
  ],
  [
    "Do you repair phones, laptops and Macs?",
    "Yes. We repair cellphones, laptops, MacBooks, iMacs and home and business desktops, and we do memory (RAM) and storage (SSD) upgrades and data recovery. Send us a picture and the model, and we give you a price before any work starts.",
  ],
  [
    "Can I request an item that is not listed?",
    "Yes. Enter your own model, part number or product link in the quote form. You can also describe your requirements and ask us to suggest options.",
  ],
  [
    "Can I request several different items?",
    "Yes. Add laptops, servers, accessories or other items to the same request. Include quantities and specifications for each item.",
  ],
  [
    "What brands do you source?",
    "Our sourcing categories include Dell, HPE, HP, Lenovo, Cisco, Apple, Samsung, Aruba, Juniper, Ubiquiti, Fortinet, Supermicro and other business technology brands. Availability is checked for each request through reputable supplier and distributor networks.",
  ],
  [
    "Are the listed models in stock?",
    "The models on our technology pages are examples for your sourcing request. Exact specifications, availability, pricing, delivery and manufacturer warranty where applicable are confirmed in the quote. Devices in stock now, with fixed prices, are in our online shop.",
  ],
  [
    "Where are you based, and where can I request delivery?",
    "Toronto Gadgets is based in Toronto, Ontario, Canada and operates under East Yorker Corp. Tell us your delivery requirements in Canada, the United States or the GCC so we can confirm options for your request.",
  ],
  [
    "How do I get a quote?",
    "Use our quote form or contact us by phone, email or WhatsApp. Share the items, quantities, specifications and destination. We review your requirements and follow up; submitting a request does not place an order.",
  ],
];
export default function Home() {
  const picks = PICKS.map(([s, cut]) => ({ p: bySlug(s), cut })).filter((x) => x.p && x.p.stock > 0);
  return (
    <div className="mag">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            })),
          }),
        }}
      />
      <section className="shell mag-hero">
        <div className="mag-hero-copy">
          <p className="hero-eb">Tested &amp; used · New · Open box</p>
          <h1>
            <span className="ln"><span>Premium tech,</span></span>
            <span className="ln"><span className="it">for less.</span></span>
            <span className="ln"><span>Tested in Toronto.</span></span>
          </h1>
          <p className="lead">Save on laptops, headphones, smartwatches and IT gear. Every item is tested by hand, graded honestly and backed by our 15-day warranty. Pay securely online, or pick up free in Toronto.</p>
          <div className="acts">
            <Link className="mbtn" href="/shop">Shop now →</Link>
            <Link className="mbtn o" href="/contact#business">Business quote</Link>
          </div>
        </div>
        <div className="collage" aria-label="Products from the shop">
          {HERO.map((h, i) => {
            const p = bySlug(h.slug);
            return (
              <Link key={h.cut} href={p ? `/shop/${p.slug}` : "/shop"} className="fl" data-depth={10 + i * 7} style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%` }}>
                <span className="obj" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${5 + (i % 3)}s` }}>
                  <Image src={`/tg-cut/${h.cut}.webp`} alt={h.label} width={720} height={720} priority={i < 2} sizes="(max-width:960px) 50vw, 30vw" />
                </span>
                <span className="sh" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${5 + (i % 3)}s` }} />
                {p && <em><small>{h.label}</small>{money(p.price)}</em>}
              </Link>
            );
          })}
        </div>
      </section>
      <div className="shell home-trust"><TrustBar /></div>
      <section className="shell mag-sec" id="departments">
        <div className="tg-sh"><h2>Shop by department</h2><Link href="/shop">See everything <Icon name="arrow" size={18} /></Link></div>
        <div className="tg-depts">
          {INDEX.map((d) => {
            const f = d.key === "business" ? null : fromPrice(d.key);
            return (
              <Link key={d.key} href={d.href} className={d.key === "business" ? "dept biz" : "dept"}>
                <span className="dimg"><Image src={`/tg-cut/${d.cut}.webp`} alt="" width={720} height={720} sizes="(max-width:760px) 40vw, 220px" /></span>
                <h3>{DEPARTMENTS.find((x) => x.key === d.key)?.label || d.title}</h3>
                <small>{d.text}</small>
                <span className="pr">{f ? `from ${f}` : "Get a quote"} →</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="shell mag-sec"><FinderStrip /></section>
      <section className="shell mag-sec" id="repairs"><RepairsCard /></section>
      <section className="mag-story" id="how-we-test">
        <div className="shell">
          <div className="kick"><span>How we test</span><span>Checked by hand in Toronto</span></div>
          <div className="grid">
            <div className="l">
            <p className="words">We power on and test every device before it&apos;s listed. Used items get an honest grade, Excellent, Good or Fair, so you know exactly what you&apos;re paying for. If it fails a test, it never reaches the shop.</p>
            <div className="grades">
              <div><span className="tg-chip">Excellent</span><span>Very light or no signs of use.</span></div>
              <div><span className="tg-chip good">Good</span><span>Light marks up close. Nothing that affects use.</span></div>
              <div><span className="tg-chip fair">Fair</span><span>Clear signs of use. Works fully, lowest price.</span></div>
              <Link href="/blog/tested-and-used-grades-explained">How we grade →</Link>
            </div>
            </div>
            <ul className="tests">{TESTS.map((t) => <li key={t} className="ok"><b aria-hidden="true">✓</b>{t}</li>)}</ul>
          </div>
        </div>
      </section>
      {picks.length > 0 && (
        <section className="shell mag-sec" id="picks">
          <div className="tg-sh"><h2>Fresh off the test bench</h2><Link href="/shop">Shop all <Icon name="arrow" size={18} /></Link></div>
          <div className="tg-grid four">{picks.slice(0, 8).map(({ p }) => <ProductCard key={p!.id} p={p!} />)}</div>
        </section>
      )}
      <section className="shell home-doors" id="business">
        <Link href="/shop" className="door you">
          <div><p className="eb">For you</p><h3>Shop our inventory</h3><p>Pay online with Square. Pick up free in Toronto or ship with tracking.</p><span className="tg-btn">Start shopping →</span></div>
          <Image src="/tg-cut/hp.webp" alt="" width={603} height={720} sizes="200px" />
        </Link>
        <Link href="/contact#business" className="door biz">
          <div><p className="eb">For business</p><h3>Get a quote</h3><p>Laptops in bulk, workstations and IT gear, sourced and tested for your team.</p><span className="tg-btn light">Request a quote →</span></div>
          <Image src="/tg-cut/p53.webp" alt="" width={592} height={458} sizes="240px" />
        </Link>
      </section>
      <section className="shell mag-sec">
        <div className="src"><h2 className="big">Why our prices<br /><em className="it">are lower.</em></h2><p>We buy smart, from auctions, retailer overstock and liquidation lots, then test every piece ourselves. Those savings go straight into the price tag. Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.</p></div>
        <div className="nums">
          <div><b>Graded</b><span>New to Fair, in plain words</span></div>
          <div><b>Free</b><span>Toronto pickup</span></div>
          <div><b data-n={15}>15</b><span>day warranty</span></div>
          <div><b>Tracked</b><span>Canada Post shipping</span></div>
        </div>
      </section>
      <section className="shell mag-sec home-guides">
        <div className="tg-sh"><h2>Buying guides</h2><Link href="/blog">All guides <Icon name="arrow" size={18} /></Link></div>
        <div className="gl">
          {GUIDES.map(([slug, cut]) => { const g = buyerGuides.find((x) => x.slug === slug); return g ? (
            <Link key={slug} href={`/blog/${slug}`} className="guide">
              <span className="gimg"><Image src={`/tg-cut/${cut}.webp`} alt="" width={720} height={560} sizes="(max-width:760px) 80vw, 360px" /></span>
              <span className="eb">Buying guide</span><b>{g.title}</b>
            </Link>) : null; })}
        </div>
      </section>
      <ReviewBand />
      <section className="shell technology-section" id="technology">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FOR BUSINESSES · SOURCING BY QUOTE</p>
            <h2>What does your business need?</h2>
          </div>
          <p>
            Explore sourcing categories.<br />Exact models are just the starting point.
          </p>
        </div>
        <div className="category-grid">
          {homepageCategories.map((c) => (
            <Link className="category-card" href={`/${c.slug}`} key={c.slug}>
              <Image
                src={c.image}
                width={600}
                height={400}
                sizes="(max-width:540px) 100vw, (max-width:1000px) 50vw, 280px"
                alt={`${c.title} category illustration`}
              />
              <h3>{c.title}</h3>
              <p>{c.description}</p>
              <span className="category-link">
                Explore options <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
          <Link
            href="/contact?mode=custom#business"
            className="category-card custom-category"
          >
            <h3>Not on the list?</h3>
            <p>
              Send models, links or specifications.
            </p>
            <span className="category-link">
              Build your request <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>
        <p className="catalogue-disclaimer">Images illustrate sourcing categories, not live stock. Specifications, availability and pricing are confirmed in your quote.</p>
      </section>
      <section className="shell faq-section">
        <h2>Common questions.</h2>
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <CompareTray />
      <HomeMotion />
    </div>
  );
}
