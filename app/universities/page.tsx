import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Icon from "../components/Icon";
import ProductCard from "../shop/ProductCard";
import CompareTray from "../compare/CompareTray";
import { groupByModel, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the tests
import { isComputer } from "../../shop/specs.mjs";
import "../shop/shop.css";
import "../shop/tools.css";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";
import "../contact/contact.css";
import "./universities.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/universities`;
const QUOTE = "/quote?type=university";
const SHEET = "/files/toronto-gadgets-supplier-sheet.pdf";
const title = "Laptops for University & College Departments | Toronto Gadgets";
const description = "Buying laptops for a department, lab or research group in Toronto? Tested business laptops and workstations, a written quote, and an Ontario business form ready to sign.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "Laptops for university and college departments", description, images: [{ url: `${SITE}/opengraph-image`, width: 1200, height: 630, alt: "Toronto Gadgets" }] },
};

const groups = groupByModel(shopItems.filter((i) => isComputer(i) && i.stock > 0))
  .sort((a, b) => a.items[0].price - b.items[0].price)
  .slice(0, 8);

const STEPS: [string, string][] = [
  ["Pick your laptops", "Choose them on our quote page. Not sure, or need something else? Email us how many, what they're for and your budget."],
  ["Download the quote", "A dated PDF with each laptop's specs, condition and price, and the HST on its own line."],
  ["Pay and receive", "Pay by card on our website. Need a purchase order? Tell us first and we'll confirm the terms in the quote. Pick up in East York, or we ship with tracking."],
];

/** Each school's own published rules, read on January 1, 2027. Amounts are before tax where the school says so. */
const RULES: { school: string; rule: string; source: string; href: string }[] = [
  { school: "University of Toronto", rule: "Under $25,000: purchasing card (limit $10,000), purchase order or certified invoice. U of T recommends its approved suppliers where feasible. We are not one of them.", source: "U of T Procurement", href: "https://www.procurement.utoronto.ca/programs-and-services/purchasing-goods-services" },
  { school: "Toronto Metropolitan University", rule: "Under $25,000: one bid is accepted, and three are recommended from $5,000. Ontario businesses get a 10% preference. Dell is TMU's vendor of record for computers, so check with Purchasing first.", source: "TMU purchasing procedure", href: "https://torontomu.ca/policies/policy-list/purchasing-procedure" },
  { school: "York University", rule: "Under $25,000: purchasing card or invoice, with at least one written quote and the supplier's Ontario business statement.", source: "York Procurement", href: "https://www.yorku.ca/procurement/purchase-goods-and-services/bobia/" },
  { school: "Humber", rule: "Up to $20,000: one written quote. Laptops go through the IT department.", source: "Humber purchasing procedure", href: "https://humber.ca/legal-and-risk-management/procedures/purchasing-procedure.html" },
  { school: "George Brown", rule: "Up to $5,000: no quote needed. $5,001 to $25,000: one written quote. IT reviews computer purchases.", source: "George Brown procurement policy", href: "https://georgebrown.ca/media/procurement-policy" },
  { school: "Seneca", rule: "Under $5,000: no quote needed. $5,000 to $9,999: one written quote. $10,000 to $19,999: two.", source: "Seneca procurement policy", href: "https://www.senecapolytechnic.ca/about/policies/procurement-policy.html" },
];

const FAQ: [string, string][] = [
  ["Are you an Ontario business?", "Yes. Toronto Gadgets is a trade name of East Yorker Corp, based in Toronto. Send us your school's Ontario business form with your request and we'll return it signed with the quote."],
  ["Are you an approved supplier or vendor of record?", "No. We're an independent Toronto shop. Your school may ask you to check its approved suppliers first, so please follow your purchasing office's rules."],
  ["Can we order ten of the same laptop?", "Ask us. We often have one or two of a model at a time. We'll tell you what's here now, what we can find, and when, before you commit to anything."],
  ["New or used?", "Both. Most are tested business laptops with a grade that tells you their condition. Some are new or open box. Every line of the quote says which."],
  ["What warranty do we get?", "Our own 15-day warranty. If a laptop has a major defect, tell us within 15 days and we'll repair it, replace it or refund you. If your IT team needs a longer warranty, tell us before we quote."],
  ["Will it work with our IT setup?", "Send us your IT team's requirements, such as memory, processor and Windows version, and we'll only quote laptops that meet them. It's best to ask your IT team before you buy."],
  ["Can students or staff buy for themselves?", "Of course. Everything in the shop is open to everyone."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Universities and colleges", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function UniversitiesPage() {
  return (
    <div className="mag gd ct rp uni">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Universities and colleges</span></nav>
          <h1>Laptops for university and college departments</h1>
          <p className="gd-dek">For a lab, a research group or a new hire. Pick what you need and get a written quote today. We test every used laptop by hand.</p>
          <div className="acts">
            <Link className="mbtn" href={QUOTE}>Get a written quote</Link>
            <a className="mbtn o" href={SHEET} target="_blank" rel="noopener">Supplier sheet (PDF)</a>
          </div>
        </div>
        <div className="ct-art" aria-hidden="true">
          <span className="o lap"><Image src="/tg-cut/lat.webp" width={720} height={500} alt="" priority sizes="(max-width:600px) 240px, 340px" /></span>
          <span className="o hd"><Image src="/tg-cut/p53.webp" width={400} height={300} alt="" sizes="160px" /></span>
          <span className="say q">Our lab needs four laptops.</span>
          <span className="say a">Sure. What will they run?</span>
        </div>
      </header>

      <section className="shell rp-steps" aria-labelledby="un-how">
        <h2 id="un-how" className="sr-only">How it works</h2>
        <ol style={{ gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>
          {STEPS.map(([h, t]) => <li key={h}><h3>{h}</h3><p>{t}</p></li>)}
        </ol>
      </section>

      {groups.length > 0 && (
        <section className="shell gd-shop" id="stock">
          <div className="kick"><span>In stock now</span><Link href="/shop?dept=computers">See all computers →</Link></div>
          <div className="product-grid">{groups.map(({ key, items }) => <ProductCard key={key} p={items[0]} options={items} />)}</div>
        </section>
      )}

      <section className="shell uni-rules" id="rules">
        <div className="kick"><span>What your school asks for</span></div>
        <p>A quick guide to smaller purchases, from each school&apos;s own pages (read January 1, 2027). Rules change, so your purchasing office has the final word.</p>
        <dl>
          {RULES.map((r) => (
            <div key={r.school}>
              <dt>{r.school}</dt>
              <dd>{r.rule} <a href={r.href} target="_blank" rel="noopener noreferrer">{r.source} ↗</a></dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="shell ct-main uni-facts" id="supplier" aria-labelledby="un-sup">
        <div>
          <h2 id="un-sup">For your supplier file</h2>
          <dl>
            <div><dt>Business</dt><dd>Toronto Gadgets, a trade name of East Yorker Corp</dd></div>
            <div><dt>Location</dt><dd>East York, Toronto, Ontario</dd></div>
            <div><dt>GST/HST number</dt><dd>766421804RT0001</dd></div>
            <div><dt>We supply</dt><dd>Business laptops, mobile workstations, 2-in-1s, desktops and accessories. Repairs and memory or SSD upgrades too.</dd></div>
            <div><dt>Warranty</dt><dd>15 days, ours. <Link href="/returns">What it covers</Link></dd></div>
            <div><dt>Delivery</dt><dd>Pickup in East York by appointment, or Canada Post with tracking</dd></div>
          </dl>
        </div>
        <ul className="ct-ways">
          <li><Link href={QUOTE}><Icon name="chat" size={24} /><span><b>Get a written quote</b><small>Pick laptops and download a PDF</small></span><span className="go" aria-hidden="true">→</span></Link></li>
          <li><a href="mailto:info@torontogadgets.com?subject=Department%20laptop%20quote"><Icon name="mail" size={24} /><span><b>info@torontogadgets.com</b><small>Attach your IT requirements or forms</small></span><span className="go" aria-hidden="true">→</span></a></li>
          <li><a href="tel:+14372376895"><Icon name="phone" size={24} /><span><b>(437) 237-6895</b><small>Call or text</small></span><span className="go" aria-hidden="true">→</span></a></li>
        </ul>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Good to know</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p className="mag-note">Toronto Gadgets is an independent reseller, not affiliated with the brands we sell or the schools named here.</p>
      </section>
      <CompareTray />
    </div>
  );
}
