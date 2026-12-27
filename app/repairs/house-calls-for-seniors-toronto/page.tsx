import type { Metadata } from "next";
import Link from "next/link";
import RepairArt from "../RepairArt";
import RepairPicker from "../RepairPicker";
import { AreaList } from "../RepairAreas";
import { repairWhatsApp } from "../../data/repairs";
import { HOUSE_CALLS, SENIORS, areaServed } from "../../data/service-areas";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}${SENIORS}`;
const title = "House Calls for Seniors: Computer & Wi-Fi Help in Toronto";
const description = "Computer, phone and internet help for seniors at home in Toronto, Scarborough, Etobicoke, Vaughan and Markham. Wi-Fi fixes and hardware checks, in plain words.";

export const metadata: Metadata = {
  title: { absolute: `${title} | Toronto Gadgets` },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title, description, images: [{ url: `${SITE}/repairs/seniors-square.jpg`, width: 1080, height: 1080, alt: "House calls for seniors by Toronto Gadgets: internet, Wi-Fi, computer and phone help at home" }] },
};

// Name, one line, and a 24 x 24 line drawing.
const HELP: [string, string, string][] = [
  ["No internet", "We find the cause and fix what we can on the spot.", "M4 14h16v6H4ZM8 17h.01M12 17h4M12 14v-3M8.5 8.5a5 5 0 0 1 7 0M6 6a8.5 8.5 0 0 1 12 0"],
  ["Weak Wi-Fi", "We get it reaching your rooms, computer, phone, TV and printer.", "M12 19h.01M8.5 15.5a5 5 0 0 1 7 0M5.5 12a9.2 9.2 0 0 1 13 0M2.5 8.5a13.5 13.5 0 0 1 19 0"],
  ["Hardware check", "We look over your computer and tell you what's worth fixing.", "M3 4h18v12H3ZM9 20h6M12 16v4M8.5 10l2.5 2.5 4.5-5"],
  ["Slow computer", "We clean it up, run the updates and tell you if it needs a part.", "M4 18a9 9 0 1 1 16 0M12 14l4-5M12 14h.01"],
  ["Phone and tablet help", "Bigger text, photos, video calls and apps.", "M7 2.5h10v19H7ZM11 18.5h2"],
  ["New device setup", "We move your photos and files and get your email working.", "M3 7.5 12 3l9 4.5v9L12 21l-9-4.5ZM3 7.5l9 4.5 9-4.5M12 12v9"],
];

const VISIT: [string, string][] = [
  ["Tell us what's wrong", "Call, message or send a picture. Family can do it for you."],
  ["Get your price", "You get a price before we come."],
  ["We come to you", "We go slowly and explain in plain words."],
  ["You try it", "You use it yourself before we leave."],
];

const FAQ: [string, string][] = [
  ["Can I book for my mom or dad?", "Yes. Call or message us with their area and what's going on. We can talk with you first, and you're welcome to be there."],
  ["How much is a visit?", "It depends on the area and the problem. We give you a price before we come, and nothing starts until you say yes."],
  ["Will you ask for my passwords?", "No. If a password is needed, you type it yourself. We never need your banking details or bank card PIN."],
  ["What if it can't be fixed at home?", "We tell you why. If it needs a part or a workbench, we can pick it up, fix it and bring it back."],
  ["Do I need to know the model?", "No. Tell us what you see on the screen, or send a picture. We'll work out the rest."],
  ["Is this only for seniors?", "No. Anyone who wants patient help at home can ask for a visit."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Service", "@id": `${url}#service`, name: "House calls for seniors: computer, phone and internet help at home", serviceType: "Computer, internet and Wi-Fi help for seniors at home", url, image: `${SITE}/repairs/seniors-square.jpg`, description, provider: { "@id": `${SITE}/#localbusiness` }, areaServed, audience: { "@type": "Audience", audienceType: "Seniors and their families" }, hasOfferCatalog: { "@type": "OfferCatalog", name: "Help at home", itemListElement: HELP.map(([name, text]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name, description: text } })) } },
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
          <h1>House calls <em className="it">for seniors.</em></h1>
          <p className="gd-dek">Computer, phone and internet help at your home, at your pace. Across Toronto, Vaughan and Markham. You get a price first.</p>
          <div className="acts">
            <a className="mbtn" href="tel:+14372376895">Call (437) 237-6895</a>
            <a className="mbtn o" href={repairWhatsApp("computer, phone or internet at home")} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
          </div>
        </div>
        <div className="rp-home" aria-hidden="true">
          <svg viewBox="0 0 430 350" focusable="false">
            <path d="M215 14 20 158h40v158a20 20 0 0 0 20 20h270a20 20 0 0 0 20-20V158h40Z" fill="#293b3b" stroke="#293b3b" strokeWidth="14" strokeLinejoin="round" />
            <g fill="none" stroke="#ecd8a8" strokeWidth="11" strokeLinecap="round"><path d="M163 112a74 74 0 0 1 104 0M185 135a43 43 0 0 1 60 0" /></g>
            <circle cx="215" cy="160" r="8" fill="#ecd8a8" />
          </svg>
          <span><RepairArt name="apple" priority /></span>
        </div>
      </header>
      <section className="shell rp-list rp-icons">
        <div className="kick"><span>What we help with</span></div>
        <ul>{HELP.map(([t, d, art]) => <li key={t}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={art} /></svg><h2>{t}</h2><p>{d}</p></li>)}</ul>
      </section>
      <section className="shell rp-steps">
        <div className="kick"><span>How a visit works</span><span>Price first, then we come</span></div>
        <ol>{VISIT.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>
      <AreaList />
      <RepairPicker device="Help at home" problems={["Internet or Wi-Fi", "Hardware check", "Slow computer", "Phone or tablet", "New device"]} way="Come to me (house call)" />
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
