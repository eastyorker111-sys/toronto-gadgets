import { Metadata } from "next";
import Link from "next/link";
import PageHeader from "../components/PageHeader";

export const metadata: Metadata = {
  title: "About us | Toronto Gadgets, your Toronto tech shop",
  description:
    "We're a Toronto tech shop, here to help. Tested used laptops, new tech and repairs, with a 15-day warranty, free East York pickup and shipping across Canada.",
  alternates: { canonical: "https://torontogadgets.com/about" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://torontogadgets.com",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "About",
      item: "https://torontogadgets.com/about",
    },
  ],
};

export default function AboutPage() {
  return (
    <div className="shell content-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <PageHeader
        label="About us"
        eyebrow="ABOUT TORONTO GADGETS"
        title="We’re here to help."
        description="We’re a Toronto tech shop. Tell us what you need, and we’ll help you find it, fix it or set it up."
      />
      <section className="story-grid">
        <h2>Talk to us like you would across a counter.</h2>
        <div className="body-copy">
          <p>
            Not sure which laptop is right for you? Tell us what you’ll use it
            for and what you’d like to spend. We’ll show you what fits, and
            we’ll tell you if you don’t need to spend more.
          </p>
          <p>
            Our stock comes from auctions, retailers and liquidation channels.
            We check and test each item ourselves, and we tell you its real
            condition. Want to see the exact one before you buy? Ask us and
            we’ll send you photos.
          </p>
          <p>
            If your computer or phone has a problem, send us a picture. We’ll
            give you a price before any work starts.
          </p>
        </div>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><h2>How we look after you</h2></div></div>
        <div className="feature-grid">
          {[
            ["We test it first", "Each used device is tested by hand and graded, so you know what you’re getting."],
            ["We stand behind it", "You have our own 15-day warranty. If there’s a major defect, we’ll repair it, replace it or refund you."],
            ["We’re easy to reach", "Call or text (437) 237-6895, or send us a message. Pick up free in East York, or we’ll ship to you anywhere in Canada."],
          ].map(([title, text]) => (
            <article className="feature-card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <p>
          <Link href="/used" className="text-link">See our used laptops →</Link>
        </p>
        <p>
          <Link href="/repairs" className="text-link">Get something repaired →</Link>
        </p>
      </section>
      <section className="content-section">
        <div className="section-heading">
          <div><h2>Buying for your business?</h2></div>
          <p>
            We can help with that too. Send us your list, or just describe what
            your team needs, and we’ll come back to you with a quote to look
            over. <Link href="/contact#business" className="text-link">Ask for a business quote →</Link>
          </p>
        </div>
      </section>
      <section className="company-details content-section">
        <div>
          <p className="eyebrow">COMPANY INFORMATION</p>
          <h2>
            Toronto Gadgets
            <br />
            <span>East Yorker Corp</span>
          </h2>
        </div>
        <dl>
          {[
            ["Federal Corporation", "No. 1349551-5"],
            ["Ontario Corporation", "No. 1001482504"],
            ["Business Identification", "BIN 1001483714"],
            ["GST/HST Registration", "766421804RT0001"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="custom-request">
        <div>
          <h2>What can we help you with?</h2>
          <p>Send us a message. A few words are enough to get started.</p>
        </div>
        <Link href="/contact" className="button">
          Talk to us →
        </Link>
      </section>
    </div>
  );
}
