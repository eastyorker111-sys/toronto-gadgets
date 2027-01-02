import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import RentalForm from "./RentalForm";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/rentals`;
const WHATSAPP = `https://api.whatsapp.com/send?phone=14372376895&text=${encodeURIComponent("Hi Toronto Gadgets, I'd like to rent laptops.")}`;
export const metadata: Metadata = {
  title: { absolute: "Laptop Rental in Toronto for Events & Training | Toronto Gadgets" },
  description: "Need laptops for a few days or weeks in Toronto? Tell us how many and when, for an event, a class, an exam or a film shoot. We answer with a quote.",
  alternates: { canonical: url },
};
const FAQ: [string, string][] = [
  ["What does it cost?", "It depends on how many laptops, which kind and how long. Send us your dates and we write back with a full quote before you decide anything."],
  ["Which laptops do you have?", "Mostly business laptops, such as Lenovo ThinkPad, Dell Latitude and HP EliteBook, and some stronger workstations. Tell us what you’ll run on them and we’ll say what fits. If we don’t have enough for your dates, we’ll tell you."],
  ["Can you put our software on them?", "Tell us which programs you need and we’ll let you know what we can set up before you get them. For paid programs, you bring the licence."],
  ["Will they work for an exam?", "Check with your exam provider first, because some only allow certain computers or settings. Send us their list and we’ll compare it with what we have."],
  ["Can I rent just one?", "Yes, ask us. Put 1 in the form with your dates."],
];
const jsonLd = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Laptop rental", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "Service", name: "Laptop rental", serviceType: "Laptop rental", url, areaServed: { "@type": "City", name: "Toronto" }, provider: { "@id": `${SITE}/#localbusiness` } },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function RentalsPage() {
  return (
    <div className="mag gd rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Laptop rental</span></nav>
          <h1>Laptop rental <em className="it">in Toronto.</em></h1>
          <p className="gd-dek">Running an event, a class, an exam or a shoot? Tell us how many laptops and which days. We’ll come back with what we have and a quote.</p>
          <div className="acts">
            <a className="mbtn" href="#rent">Ask for a quote</a>
            <a className="mbtn o" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
        <div className="rn-row" aria-hidden="true">
          <span className="a"><Image src="/tg-cut/lat.webp" width={720} height={468} alt="" priority sizes="280px" /></span>
          <span className="b"><Image src="/tg-cut/mbp.webp" width={720} height={500} alt="" priority sizes="280px" /></span>
          <span className="c"><Image src="/tg-cut/p53.webp" width={592} height={458} alt="" priority sizes="300px" /></span>
        </div>
      </header>
      <section className="shell rq-main" id="rent" aria-label="Rental request"><RentalForm /></section>
      <section className="shell rp-steps" aria-labelledby="rn-how">
        <h2 id="rn-how" className="sr-only">How it works</h2>
        <ol>
          <li><h3>You tell us</h3><p>How many, which days, and what they’re for.</p></li>
          <li><h3>We write back</h3><p>The laptops we have for your dates, the price and the rental terms.</p></li>
          <li><h3>You say yes</h3><p>Nothing is booked before that.</p></li>
          <li><h3>Use them, bring them back</h3><p>Copy your files off first. We erase the laptops after every rental.</p></li>
        </ol>
      </section>
      <section className="shell gd-faq" aria-labelledby="rn-faq">
        <h2 id="rn-faq">Good to know</h2>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="shell rp-list">
        <p>Need them for longer? Buying may make more sense. <Link href="/shop?dept=computers" style={{ textDecoration: "underline" }}>See our laptops</Link> or <Link href="/contact#business" style={{ textDecoration: "underline" }}>ask for a business quote</Link>.</p>
      </section>
    </div>
  );
}
