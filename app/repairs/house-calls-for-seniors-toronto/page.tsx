import type { Metadata } from "next";
import Link from "next/link";
import RepairArt from "../RepairArt";
import QuoteWays from "../QuoteWays";
import RepairPicker from "../RepairPicker";
import { AreaList } from "../RepairAreas";
import { QUOTE_FAQ, quoteChannels } from "../../data/repairs";
import { HOUSE_CALLS, SENIORS, areaServed } from "../../data/service-areas";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}${SENIORS}`;
const title = "Computer Help for Seniors in Toronto: Home Visits";
const description = "Computer help for seniors at home in Toronto, Scarborough, Etobicoke, Vaughan and Markham. Phone and tablet repair too. Call, WhatsApp or ask us to call you.";

export const metadata: Metadata = {
  title: { absolute: `${title} | Toronto Gadgets` },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title, description, images: [{ url: `${SITE}/repairs/seniors-hardware.jpg`, width: 1080, height: 1080, alt: "House calls for seniors by Toronto Gadgets: computer hardware checks, phone and tablet repair and device setup at home" }] },
};

// Name, one line, and a 24 x 24 line drawing.
const HELP: [string, string, string][] = [
  ["Hardware check", "We look over your computer and tell you what's worth fixing.", "M3 4h18v12H3ZM9 20h6M12 16v4M8.5 10l2.5 2.5 4.5-5"],
  ["Won't turn on", "We find out why and tell you what it needs.", "M12 3v9M6.5 6.8a8 8 0 1 0 11 0"],
  ["Slow computer", "We check the drive and memory and tell you if a new part would help.", "M4 18a9 9 0 1 1 16 0M12 14l4-5M12 14h.01"],
  ["Battery or charging", "It dies fast, won't charge or the plug is loose.", "M3 8h15v8H3ZM21 11v2M11 9.5 8.5 12.5h4L10 15"],
  ["Phone and tablet repair", "Cracked screens, tired batteries and loose charging plugs.", "M7 2.5h10v19H7ZM11 18.5h2M17 6l-4 3 2 2-4 3"],
  ["New device setup", "We set up your new computer, phone or tablet and move your photos and files.", "M3 7.5 12 3l9 4.5v9L12 21l-9-4.5ZM3 7.5l9 4.5 9-4.5M12 12v9"],
];

const VISIT: [string, string][] = [
  ["Tell us what's wrong", "Call, message or send a picture. Family can do it for you."],
  ["Get your price", "You get a price before we come."],
  ["We come to you", "We go slowly and explain in plain words."],
  ["You try it", "You use it yourself before we leave."],
];

const FAQ: [string, string][] = [
  QUOTE_FAQ,
  ["Can I book for my mom or dad?", "Yes. Call or message us with their area and what's going on. We can talk with you first, and you're welcome to be there."],
  ["How much is a visit?", "It depends on the area and the problem. We give you a price before we come, and nothing starts until you say yes."],
  ["Will you ask for my passwords?", "No. If a password is needed, you type it yourself. We never need your banking details or bank card PIN."],
  ["What if it can't be fixed at home?", "We tell you why. If it needs a part or a workbench, we can pick it up, fix it and bring it back."],
  ["Do I need to know the model?", "No. Tell us what you see on the screen, or send a picture. We'll work out the rest."],
  ["Is this only for seniors?", "No. Anyone who wants patient help at home can ask for a visit."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Service", "@id": `${url}#service`, name: "House calls for seniors: computer, phone and tablet repair and setup at home", serviceType: "Computer hardware checks, phone and tablet repair and device setup for seniors at home", url, image: `${SITE}/repairs/seniors-hardware.jpg`, description, provider: { "@id": `${SITE}/#localbusiness` }, areaServed, availableChannel: quoteChannels(url), audience: { "@type": "Audience", audienceType: "Seniors and their families" }, hasOfferCatalog: { "@type": "OfferCatalog", name: "Help at home", itemListElement: HELP.map(([name, text]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name, description: text } })) } },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Repairs", item: `${SITE}/repairs` },
    { "@type": "ListItem", position: 3, name: "House calls for seniors", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function SeniorsPage() {
  return (
    <div className="mag gd rp rp-big">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
          <h1>Computer help <em className="it">for seniors, at home.</em></h1>
          <p className="gd-dek">House calls for computer, phone and tablet repair and setup, across Toronto, Vaughan and Markham. We go at your pace, and you get a price first.</p>
          <div className="acts">
            <a className="mbtn" href="tel:+14372376895">Call (437) 237-6895</a>
            <a className="mbtn o" href="#ask">Ask us to call you</a>
          </div>
        </div>
        <div className="rp-home" aria-hidden="true">
          <svg viewBox="0 0 430 350" focusable="false">
            <path d="M215 14 20 158h40v158a20 20 0 0 0 20 20h270a20 20 0 0 0 20-20V158h40Z" fill="#293b3b" stroke="#293b3b" strokeWidth="14" strokeLinejoin="round" />
            <path transform="translate(173 74) scale(3.5)" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" fill="none" stroke="#ecd8a8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span><RepairArt name="apple" priority /></span>
        </div>
      </header>
      <QuoteWays what="a house call for a senior" />
      <section className="shell rp-list rp-icons">
        <div className="kick"><span>What we help with</span></div>
        <ul>{HELP.map(([t, d, art]) => <li key={t}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={art} /></svg><h2>{t}</h2><p>{d}</p></li>)}</ul>
      </section>
      <section className="shell rp-steps">
        <div className="kick"><span>How a visit works</span><span>Price first, then we come</span></div>
        <ol>{VISIT.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>
      <AreaList />
      <RepairPicker device="Help at home" problems={["Hardware check", "Won't turn on", "Slow computer", "Phone or tablet repair", "New device setup"]} way="Come to me (house call)" />
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="shell us-more">
        <div className="kick"><span>More help</span><Link href="/repairs">All repairs →</Link></div>
        <div className="us-links"><Link href={HOUSE_CALLS}>House calls &amp; pick-up</Link><Link href="/repairs/computer-repair-toronto">Computer repair</Link><Link href="/repairs/laptop-repair-toronto">Laptop repair</Link><Link href="/repairs/cell-phone-repair-toronto">Cell phone repair</Link><Link href="/repair-or-replace">Repair or replace?</Link><Link href="/languages">Other languages</Link></div>
      </section>
    </div>
  );
}
