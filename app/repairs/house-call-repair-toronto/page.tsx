import type { Metadata } from "next";
import Link from "next/link";
import RepairArt from "../RepairArt";
import RepairPicker from "../RepairPicker";
import { AreaList, RepairWays } from "../RepairAreas";
import { REPAIR_PAGES } from "../../data/repair-pages";
import { repairWhatsApp } from "../../data/repairs";
import { HOUSE_CALLS, areaServed } from "../../data/service-areas";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}${HOUSE_CALLS}`;
const description = "Computer, laptop and phone repair at your home or office, or we pick it up. Help for seniors, Wi-Fi and hardware checks too. Etobicoke to Scarborough, Vaughan, Markham.";

export const metadata: Metadata = {
  title: { absolute: "House Call Computer & Phone Repair in Toronto | Toronto Gadgets" },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "House call repairs, pick-up and drop-off in Toronto", description, images: [{ url: `${SITE}/repairs/repairs-card.jpg`, width: 1200, height: 900, alt: "Toronto Gadgets repairs: phones, laptops, Macs and desktops" }] },
};

const HOME_HELP: [string, string][] = [
  ["Internet and Wi-Fi", "No connection, slow Wi-Fi or a room it doesn't reach."],
  ["Hardware check", "We look over your computer and tell you what's worn, what's fine and what's worth fixing."],
  ["Computer and phone help", "Slow computer, updates, email, or a new device to set up."],
];

const FAQ: [string, string][] = [
  ["Do you help seniors at home?", "Yes. We help with internet and Wi-Fi problems, hardware checks, and everyday computer and phone questions. We go at your pace and explain things in plain words. You can also book for a parent or grandparent."],
  ["How much is a house call?", "It depends on where you are and what needs fixing. Send a picture and your area, and we'll give you a price before we come."],
  ["Can everything be fixed at my place?", "Not always. Some repairs need a part or a workbench. If that's the case, we'll tell you, and we can pick the device up instead."],
  ["How does pick-up work?", "Tell us your area and what's wrong. We agree on a price and a time, collect the device, fix it and bring it back."],
  ["What should I do before you come?", "Back up your files if you can, and have the charger and your password handy. You type the password yourself."],
  ["Do you visit offices?", "Yes. We set up and repair computers for offices, clinics, hospitals and schools. Tell us how many machines you have."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Service", name: "House call computer and phone repair in Toronto", serviceType: "House call computer and phone repair, internet and Wi-Fi help, hardware checks and computer help for seniors, with pick-up and drop-off", url, description, provider: { "@id": `${SITE}/#localbusiness` }, areaServed },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Repairs", item: `${SITE}/repairs` },
    { "@type": "ListItem", position: 3, name: "House calls and pick-up", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function HouseCallsPage() {
  return (
    <div className="mag gd rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
          <h1>We come to you. <em className="it">Or pick it up.</em></h1>
          <p className="gd-dek">House call repairs for computers, laptops, Macs and phones across Toronto, Vaughan and Markham. You get a price first.</p>
          <div className="acts">
            <a className="mbtn" href="#quote">Get a house call quote →</a>
            <a className="mbtn o" href="tel:+14372376895">Call (437) 237-6895</a>
          </div>
        </div>
        <div className="rp-pair" aria-hidden="true">
          <span className="l"><RepairArt name="apple" priority /></span>
          <span className="p"><RepairArt name="phones" /></span>
        </div>
      </header>
      <RepairWays link={false} />
      <section className="shell rp-list" id="seniors">
        <div className="kick"><span>Tech help at home for seniors, and anyone who wants it</span></div>
        <ul>{HOME_HELP.map(([t, d]) => <li key={t}><h2>{t}</h2><p>{d}</p></li>)}</ul>
        <p className="mag-note">We go at your pace and explain things in plain words. Booking for a parent or grandparent? That&apos;s fine too.</p>
        <div className="acts">
          <a className="mbtn" href="tel:+14372376895">Call (437) 237-6895</a>
          <a className="mbtn o" href={repairWhatsApp("computer, phone or internet at home")} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
        </div>
      </section>
      <AreaList />
      <RepairPicker way="Come to me (house call)" />
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="shell us-more">
        <div className="kick"><span>What we fix</span><Link href="/repairs">All repairs →</Link></div>
        <div className="us-links">{REPAIR_PAGES.map((p) => <Link key={p.slug} href={`/repairs/${p.slug}`}>{p.short}</Link>)}</div>
        <p className="mag-note">Toronto Gadgets is an independent repair and resale business, not affiliated with or authorized by Apple, Samsung, Google or the other brands we repair.</p>
      </section>
    </div>
  );
}
