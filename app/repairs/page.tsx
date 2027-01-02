import type { Metadata } from "next";
import Link from "next/link";
import QuoteWays from "./QuoteWays";
import RepairPicker from "./RepairPicker";
import RepairArt from "./RepairArt";
import { AreaList, RepairWays, SeniorsBand } from "./RepairAreas";
import { REPAIR_PAGES } from "../data/repair-pages";
import { REPAIR_JOBS } from "../data/repair-jobs";
import { QUOTE_FAQ, REPAIRS, quoteChannels, repairWhatsApp } from "../data/repairs";
import { EAST_YORK, HOUSE_CALLS, SENIORS, areaServed } from "../data/service-areas";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "./repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/repairs`;

export const metadata: Metadata = {
  title: { absolute: "Phone, Laptop & Mac Repair in Toronto & GTA | Toronto Gadgets" },
  description: "Phone, iPad, Samsung, laptop and MacBook repair in Toronto. Call, WhatsApp or send a picture for your repair quote. House calls, pick-up and drop-off.",
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url: url, title: "Broken? We fix it. Repairs at Toronto Gadgets", description: "Phone, laptop, Mac and desktop repairs across Toronto and the GTA. You get a price before any work starts.", images: [{ url: `${SITE}/repairs/repairs-card.jpg`, width: 1200, height: 900, alt: "Toronto Gadgets repairs: phones, laptops, Macs and desktops" }] },
};

const STEPS: [string, string][] = [
  ["Send a picture", "Show us the damage and tell us the model if you know it."],
  ["Get your price", "We tell you the cost and the timing before any work starts."],
  ["Drop-off, pick-up or house call", "Bring it to East York, or we come to you."],
  ["Get it back, working", "We test it with you before we call it done."],
];

const FAQ: [string, string][] = [
  QUOTE_FAQ,
  ["What do you repair?", "Cellphones, laptops, MacBooks, iMacs, home and business desktops, and workstations. We also do upgrades and data recovery. If yours isn't on the list, ask us anyway. If we can't fix it, we'll tell you."],
  ["How much will it cost?", "It depends on the model and the part. Send a picture and the model, and we'll give you a price before any work starts. If we need to see the device first, we'll say so."],
  ["How long does it take?", "That depends on the repair and whether the part has to be ordered. We tell you the timing together with the price."],
  ["Do you do house calls?", "Yes, from Etobicoke to Scarborough and up to Vaughan and Markham. We can also pick your device up and bring it back. Tell us your area and we'll give you a price first."],
  ["Can you add more memory or storage to my laptop?", "Often, yes. Some thin laptops and newer Macs have memory that can't be changed. Send us the model and we'll check it first."],
  ["Will my files be safe?", "Please back up your phone or computer first if you can. If it won't turn on, tell us and we'll talk through the options before we touch anything."],
  ["Is it worth fixing?", "Sometimes it isn't, and we'll say so. We also sell tested used laptops with a 15-day warranty, so you can compare both options."],
  ["Do you work with businesses?", "Yes. We set up computers, storage and network equipment for offices, clinics, hospitals and schools, and we repair and upgrade the machines you already have."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Repairs", item: url },
  ] },
  ...REPAIRS.map((r) => ({
    "@context": "https://schema.org", "@type": "Service", name: r.name, serviceType: r.name, url: `${url}#${r.key}`,
    description: `${r.text} ${r.points.join(", ")}.`,
    provider: { "@id": `${SITE}/#localbusiness` },
    areaServed,
    availableChannel: quoteChannels(url),
  })),
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function RepairsPage() {
  return (
    <div className="mag gd rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Repairs</span></nav>
          <h1>Phone &amp; computer repair <em className="it">in Toronto.</em></h1>
          <p className="gd-dek">Broken? We fix it. iPhone, Samsung, iPad, laptop and MacBook repair across Toronto and the GTA. We can come to you, pick it up, or you drop it off. Tell us what happened and we&apos;ll give you a price first.</p>
          <div className="acts">
            <a className="mbtn" href="#ask">Get a repair quote →</a>
            <a className="mbtn o" href="tel:+14372376895">Call (437) 237-6895</a>
          </div>
        </div>
        <div className="rp-pair" aria-hidden="true">
          <span className="l"><RepairArt name="apple" priority /></span>
          <span className="p"><RepairArt name="phones" /></span>
        </div>
      </header>

      <QuoteWays what="a repair" />

      <SeniorsBand />

      <RepairWays />

      <RepairPicker />

      <section className="shell rp-grid" aria-label="Repair services">
        {REPAIRS.map((r) => (
          <article key={r.key} id={r.key} className={r.key === "business" ? "biz" : undefined}>
            <span className="art"><RepairArt name={r.key} /></span>
            <h2>{r.page ? <Link href={r.page}>{r.name}</Link> : r.name}</h2>
            <p>{r.text}</p>
            <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
            {r.key === "business"
              ? <Link href="/contact?mode=custom&item=IT%20setup#business">Get a business quote →</Link>
              : <a href={repairWhatsApp(r.ask)} target="_blank" rel="noopener noreferrer" aria-label={`Get a price for ${r.name} on WhatsApp`}>Get a price →</a>}
          </article>
        ))}
        <a className="snap" href="#quote"><h2>Not sure what&apos;s wrong?</h2><p>Send us a picture. We&apos;ll take a look and send you a price.</p><b>Send a picture →</b></a>
      </section>

      <section className="shell us-more">
        <div className="kick"><span>Find your device</span></div>
        <div className="us-links"><Link href={HOUSE_CALLS}>House calls &amp; pick-up</Link><Link href={SENIORS}>House calls for seniors</Link><Link href={EAST_YORK}>Repairs in East York</Link><Link href="/repairs/schools-and-clinics-toronto">Schools &amp; clinics</Link><Link href="/office-computer-care">Monthly office care</Link>{[...REPAIR_PAGES, ...REPAIR_JOBS].map((p) => <Link key={p.slug} href={`/repairs/${p.slug}`}>{p.short}</Link>)}</div>
      </section>

      <section className="shell rp-steps">
        <div className="kick"><span>How it works</span><span>Price first, then we start</span></div>
        <ol>{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>

      <AreaList />

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions</span><Link href="/shop?dept=computers">Or shop tested laptops →</Link></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p className="mag-note">We proudly serve Toronto and all of Canada. Toronto Gadgets is an independent repair and resale business, not affiliated with or authorized by Apple, Samsung, Google or the other brands we repair.</p>
      </section>
    </div>
  );
}
