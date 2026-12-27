import type { Metadata } from "next";
import Link from "next/link";
import RepairArt from "../RepairArt";
import QuoteWays from "../QuoteWays";
import RepairPicker from "../RepairPicker";
import { AreaList, RepairWays, SeniorsBand } from "../RepairAreas";
import { QUOTE_FAQ, quoteChannels } from "../../data/repairs";
import { REPAIR_PAGES } from "../../data/repair-pages";
import { HOUSE_CALLS, SENIORS, areaServed } from "../../data/service-areas";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}${HOUSE_CALLS}`;
const description = "Computer, laptop and phone repair that comes to your house in Toronto, Scarborough, Etobicoke, Vaughan and Markham. Call or WhatsApp for a home visit quote.";

export const metadata: Metadata = {
  title: { absolute: "House Call Computer & Phone Repair in Toronto | Toronto Gadgets" },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "House call repairs, pick-up and drop-off in Toronto", description, images: [{ url: `${SITE}/repairs/repairs-card.jpg`, width: 1200, height: 900, alt: "Toronto Gadgets repairs: phones, laptops, Macs and desktops" }] },
};

const FAQ: [string, string][] = [
  QUOTE_FAQ,
  ["Do you do home visits for computer repair?", "Yes. We come to your home or office in Toronto, Etobicoke, North York, East York, Scarborough, Vaughan and Markham for computer, laptop, phone and tablet repair. You get a price before we come."],
  ["Do you help seniors at home?", "Yes. We do computer hardware checks, repair phones and tablets, and set up new devices. We go at your pace and explain things in plain words. You can also book for a parent or grandparent."],
  ["How much is a house call?", "It depends on where you are and what needs fixing. Send a picture and your area, and we'll give you a price before we come."],
  ["Can everything be fixed at my place?", "Not always. Some repairs need a part or a workbench. If that's the case, we'll tell you, and we can pick the device up instead."],
  ["How does pick-up work?", "Tell us your area and what's wrong. We agree on a price and a time, collect the device, fix it and bring it back."],
  ["What should I do before you come?", "Back up your files if you can, and have the charger and your password handy. You type the password yourself."],
  ["Do you visit offices?", "Yes. We set up and repair computers for offices, clinics, hospitals and schools. Tell us how many machines you have."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Service", name: "House call computer and phone repair in Toronto", serviceType: "House call computer and phone repair, and hardware checks, phone and tablet repair and device setup for seniors, with pick-up and drop-off", url, description, provider: { "@id": `${SITE}/#localbusiness` }, areaServed, availableChannel: quoteChannels(url) },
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
          <p className="gd-dek">Computer, laptop and phone repair that comes to your house or office, across Toronto, Vaughan and Markham. Tell us what happened and we&apos;ll give you a price first.</p>
          <div className="acts">
            <a className="mbtn" href="#ask">Get a house call quote →</a>
            <Link className="mbtn o" href={SENIORS}>House calls for seniors</Link>
          </div>
        </div>
        <div className="rp-pair" aria-hidden="true">
          <span className="l"><RepairArt name="apple" priority /></span>
          <span className="p"><RepairArt name="phones" /></span>
        </div>
      </header>
      <QuoteWays what="a house call repair" />
      <SeniorsBand />
      <RepairWays link={false} />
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
