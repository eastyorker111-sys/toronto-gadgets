import type { Metadata } from "next";
import Link from "next/link";
import QuoteBuilder from "./QuoteBuilder";
import "../magazine.css";
import "../blog/guides.css";
import "./quote.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/quote`;
export const metadata: Metadata = {
  title: { absolute: "Instant Laptop Quote (PDF) for Offices & Non-Profits | Toronto Gadgets" },
  description: "Pick laptops from our live stock in Toronto and download a dated, numbered quote with tax shown. For offices, non-profits, grant applications, schools and student funding.",
  alternates: { canonical: url },
};

const FAQ: { q: string; a: string; link?: [string, string] }[] = [
  { q: "What is on the quote?", a: "A quote number, today’s date, your name or organization, each item with its specs and condition, the price of each, delivery, tax on its own line and the total. Our business name, GST/HST number and contact details are on it too." },
  { q: "You have one of a laptop and I need ten. What happens?", a: "Most of our used laptops are single units. You can mix different models that are in stock, or ask for more of one. If we need to find some of them, the PDF says “Estimate” and shows how many. We confirm the exact laptops, price and timing in writing before you pay anything." },
  { q: "How long are the prices good for?", a: "30 days, while the items are in stock. We set them aside once you order." },
  { q: "Do I have to pay or sign up?", a: "No. The quote is free and there’s nothing to sign. Tell us when you’re ready." },
  { q: "Can I use it for an Ontario Trillium Foundation Capital grant?", a: "The Capital grant asks for at least one dated, itemized quote or estimate when you buy more than $5,000 from one supplier, made within 6 months before the deadline, plus a picture of the equipment. Our PDF is dated and itemized, and you can save a picture of each item here. The next round is open February 3 to March 3, 2027. We’re a shop, not part of the foundation, so please check your application with them.", link: ["https://otf.ca/our-grants/community-investments-grants/capital-grant", "Read the Capital grant rules"] },
  { q: "Does that grant accept used computers?", a: "The grant pages we read on January 1, 2027 don’t say yes or no. Please ask the foundation before you apply. If they want new equipment, tick “New only” when you pick your laptops." },
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Service", name: "Instant laptop quotes", serviceType: "Written quotes for business and grant purchases", url, description: metadata.description, provider: { "@id": `${SITE}/#localbusiness` }, areaServed: { "@type": "Country", name: "Canada" } },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Instant quote", item: url },
  ] },
];

export default function QuotePage() {
  return (
    <div className="mag gd qt">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell qt-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Instant quote</span></nav>
        <h1>A written quote, <em className="it">right now.</em></h1>
        <p className="gd-dek">Need something on paper for your boss, your board or a grant? Pick your laptops and download a dated PDF with tax shown.</p>
      </header>
      <QuoteBuilder />
      <section className="shell qt-faq" aria-labelledby="qt-faq-h">
        <h2 id="qt-faq-h">Good questions</h2>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}{f.link && <> <a href={f.link[0]} target="_blank" rel="noopener noreferrer">{f.link[1]}</a></>}</p>
          </details>
        ))}
        <p className="qt-else">Need servers, a big order or something we don’t list? <Link href="/contact#business">Tell us what you need</Link> and we’ll price it for you.</p>
      </section>
    </div>
  );
}
