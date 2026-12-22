import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import QuoteForm from "../components/QuoteForm";
import QuoteFormFromUrl from "../components/QuoteFormFromUrl";
import Icon from "../components/Icon";
import RepairArt from "../repairs/RepairArt";
import ContactForm from "./ContactForm";
import { contactLinks } from "../data/contact";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";
import "./contact.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/contact`;
const WHATSAPP = `https://api.whatsapp.com/send?phone=14372376895&text=${encodeURIComponent("Hi Toronto Gadgets, I have a question.")}`;

export const metadata: Metadata = {
  title: { absolute: "Contact Toronto Gadgets | Questions, Orders & Business Quotes" },
  description: "Ask about a laptop, an order, a repair or a business quote. Message, call, text or email Toronto Gadgets in East York, Toronto.",
  alternates: { canonical: url },
};

const jsonLd = [
  { "@context": "https://schema.org", "@type": "ContactPage", url, name: "Contact Toronto Gadgets", mainEntity: { "@id": `${SITE}/#localbusiness` } },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Contact", item: url },
  ] },
];

export default function ContactPage() {
  return (
    <div className="mag gd ct">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Contact</span></nav>
          <h1>Ask us <em className="it">anything.</em></h1>
          <p className="gd-dek">Not sure which laptop fits, or need help with an order? Tell us, and we&apos;ll walk you through the options. No pressure.</p>
          <div className="acts">
            <a className="mbtn" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            <a className="mbtn o" href="tel:+14372376895">Call (437) 237-6895</a>
          </div>
        </div>
        <div className="ct-art" aria-hidden="true">
          <span className="o lap"><Image src="/repairs/laptop.webp" width={720} height={466} alt="" priority sizes="(max-width:600px) 240px, 340px" /></span>
          <span className="o hd"><Image src="/tg-cut/head2.webp" width={400} height={460} alt="" sizes="160px" /></span>
          <span className="say q">Is this one good for school?</span>
          <span className="say a">Yes. Here are two that fit.</span>
        </div>
      </header>

      <section className="shell ct-main" id="message" aria-label="Contact us">
        <ContactForm />
        <div>
          <ul className="ct-ways">
            <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={24} /><span><b>WhatsApp</b><small>Send a question or a picture</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><a href="tel:+14372376895"><Icon name="phone" size={24} /><span><b>(437) 237-6895</b><small>Call or text</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><a href="mailto:info@torontogadgets.com"><Icon name="mail" size={24} /><span><b>info@torontogadgets.com</b><small>Orders, warranty, real photos</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><div className="row"><Icon name="pin" size={24} /><span><b>East York, Toronto</b><small>Free pickup, by appointment</small></span></div></li>
          </ul>
          <p className="ct-more">Find us on <a href={contactLinks.googleMaps} target="_blank" rel="noopener noreferrer">Google Maps</a>, <a href={contactLinks.instagram} target="_blank" rel="noopener noreferrer">Instagram</a> and <a href={contactLinks.linkedIn} target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
        </div>
      </section>

      <section className="shell ct-doors" aria-label="Repairs and business">
        <Link href="/repairs#quote">
          <span><h2>Something broken?</h2><p>Send a picture and get a price before any work starts.</p><b>Get a repair quote →</b></span>
          <span className="art" aria-hidden="true"><RepairArt name="phones" /></span>
        </Link>
        <a className="biz" href="#business">
          <span><h2>Buying for a business?</h2><p>Send your list. We come back with prices and availability.</p><b>Get a business quote ↓</b></span>
          <span className="art" aria-hidden="true"><Image src="/tg-cut/hub.webp" width={300} height={300} alt="" sizes="150px" /></span>
        </a>
      </section>

      <section id="business" aria-labelledby="ct-biz-h">
        <div className="shell quote-page">
          <h2 id="ct-biz-h">Business quote</h2>
          <p className="intro quote-intro">Laptops, workstations, servers, networking and more. Pick a model or describe what you need, and we&apos;ll quote it.</p>
          <div className="quote-layout">
            <Suspense fallback={<QuoteForm initialCategory="" initialItem="" custom={false} help={false} />}>
              <QuoteFormFromUrl />
            </Suspense>
            <aside className="quote-aside">
              <h3>What happens next</h3>
              <ol>
                <li>You send your list by email or WhatsApp.</li>
                <li>We check the options and ask if anything is unclear.</li>
                <li>You get a quote with prices and availability.</li>
                <li>Nothing is ordered until you say yes.</li>
              </ol>
              <h3>Where we deliver</h3>
              <p>Canada, the United States and the GCC. Delivery options and timing are confirmed in each quote.</p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
