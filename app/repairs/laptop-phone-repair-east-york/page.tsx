// The home area: people in East York look for repairs by neighbourhood, and this is where drop-off is.
import type { Metadata } from "next";
import Link from "next/link";
import RepairArt from "../RepairArt";
import QuoteWays from "../QuoteWays";
import RepairPicker from "../RepairPicker";
import { RepairWays } from "../RepairAreas";
import { QUOTE_FAQ, quoteChannels } from "../../data/repairs";
import { REPAIR_PAGES } from "../../data/repair-pages";
import { REPAIR_JOBS } from "../../data/repair-jobs";
import { EAST_YORK, HOUSE_CALLS, SENIORS } from "../../data/service-areas";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}${EAST_YORK}`;
const description = "Laptop, computer, phone and tablet repair in East York, Toronto. Drop it off by appointment, or we come to you. Call or WhatsApp us for a price first.";

export const metadata: Metadata = {
  title: { absolute: "Laptop, Computer & Phone Repair in East York | Toronto Gadgets" },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "Laptop, computer and phone repair in East York", description, images: [{ url: `${SITE}/repairs/repairs-card.jpg`, width: 1200, height: 900, alt: "Toronto Gadgets repairs: phones, laptops, Macs and desktops" }] },
};

const NEARBY = ["Leaside", "Thorncliffe Park", "Flemingdon Park", "Pape Village", "O'Connor", "Woodbine Heights", "Danforth Village", "Crescent Town", "Broadview North"];

const FIXES: [string, string, string][] = [
  ["Laptop repair", "Cracked screens, tired batteries, dead keys, and laptops that are slow or won't turn on. Dell, HP, Lenovo, Surface and more.", "laptop-repair-toronto"],
  ["Phone repair", "Screens, batteries and charging ports on Google Pixel, Motorola, OnePlus and other phones.", "cell-phone-repair-toronto"],
  ["iPhone repair", "Broken screen or back glass, weak battery, or a port that won't charge.", "iphone-repair-toronto"],
  ["Samsung repair", "Galaxy S, Note, A and Z phones: screens, batteries and charging.", "samsung-phone-repair-toronto"],
  ["iPad and tablet repair", "Cracked glass, dark display, battery or charging port.", "ipad-repair-toronto"],
  ["MacBook repair", "Screens, batteries, keyboards, spills and macOS problems.", "macbook-repair-toronto"],
  ["Computer and desktop repair", "Home PCs, gaming PCs and office towers that crash, overheat or won't start.", "computer-repair-toronto"],
  ["RAM and SSD upgrades", "More memory and a faster drive for the computer you already have.", "ssd-ram-upgrade-toronto"],
  ["Data recovery", "Photos and work files from a drive, computer or phone that stopped working.", "data-recovery-toronto"],
];

const FAQ: [string, string][] = [
  QUOTE_FAQ,
  ["Where can I get my laptop repaired in East York?", "Right here. Message us first, tell us what's wrong, and we'll give you a price and a drop-off time in East York that suits you."],
  ["Can I just walk in?", "Please message or call us first. Drop-off is by appointment, so someone is ready for you and your device."],
  ["Can you come to my home in East York?", "Yes. We do house calls and pick-up in East York and across Toronto. Tell us your area and what's wrong, and you get a price before we come."],
  ["How much does a laptop or phone repair cost?", "It depends on the model and the part. Send us both and we'll give you a price and the timing before any work starts."],
  ["Is it worth fixing, or should I replace it?", "We'll tell you honestly. We also sell tested used laptops with a 15-day warranty, so you can put both prices side by side."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Service", name: "Laptop, computer and phone repair in East York", serviceType: "Laptop, computer, phone and tablet repair", url, description,
    provider: { "@id": `${SITE}/#localbusiness` },
    areaServed: ["East York", ...NEARBY].map((name) => ({ "@type": "Place", name: `${name}, Toronto, ON` })),
    availableChannel: quoteChannels(url),
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Repairs in East York", itemListElement: FIXES.map(([name, text, slug]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name, description: text, url: `${SITE}/repairs/${slug}` } })) } },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Repairs", item: `${SITE}/repairs` },
    { "@type": "ListItem", position: 3, name: "East York", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function EastYorkPage() {
  return (
    <div className="mag gd rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
          <h1>Laptop, computer and phone repair <em className="it">in East York</em></h1>
          <p className="gd-dek">We&apos;re your neighbours. Tell us what happened, get a price, then drop it off in East York or we&apos;ll come to you.</p>
          <div className="acts">
            <a className="mbtn" href="#ask">Get a repair quote →</a>
            <a className="mbtn o" href="tel:+14372376895">Call (437) 237-6895</a>
          </div>
        </div>
        <div className="rp-pair" aria-hidden="true">
          <span className="l"><RepairArt name="laptops" priority /></span>
          <span className="p"><RepairArt name="phones" /></span>
        </div>
      </header>

      <QuoteWays what="a repair in East York" />

      <section className="shell rp-list">
        <div className="kick"><span>What we fix in East York</span><Link href="/repairs">All repairs →</Link></div>
        <ul>{FIXES.map(([t, d, slug]) => <li key={slug}><h2><Link href={`/repairs/${slug}`}>{t} →</Link></h2><p>{d}</p></li>)}</ul>
      </section>

      <RepairWays />

      <section className="shell rp-areas" id="areas">
        <div className="kick"><span>Around the corner from you</span></div>
        <p>We help people in {NEARBY.slice(0, -1).join(", ")} and {NEARBY.at(-1)}. Live a little further? We go from Etobicoke to Scarborough, and up to Vaughan and Markham.</p>
      </section>

      <RepairPicker />

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="shell us-more">
        <div className="kick"><span>More help nearby</span></div>
        <div className="us-links">
          <Link href={HOUSE_CALLS}>House calls &amp; pick-up</Link><Link href={SENIORS}>House calls for seniors</Link>
          {[...REPAIR_PAGES, ...REPAIR_JOBS].filter((p) => !FIXES.some((f) => f[2] === p.slug)).map((p) => <Link key={p.slug} href={`/repairs/${p.slug}`}>{p.short}</Link>)}
          <Link href="/used">Used laptops in Toronto</Link>
        </div>
        <p className="mag-note">Toronto Gadgets is an independent repair and resale business, not affiliated with or authorized by Apple, Samsung, Google or the other brands we repair.</p>
      </section>
    </div>
  );
}
