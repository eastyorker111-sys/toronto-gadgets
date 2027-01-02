import type { Metadata } from "next";
import Link from "next/link";
import { longDate, updates } from "./all";
import GoogleFavourite from "../components/GoogleFavourite";
import "../magazine.css";
import "../blog/guides.css";
import "./updates.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/updates`;
const description = "What's new at TG Toronto Gadgets: repairs, house calls, pick-up and drop-off, and tested laptops and phones in Toronto and the GTA.";

export const metadata: Metadata = {
  title: { absolute: "Updates: Repairs, House Calls & Tech in Toronto | Toronto Gadgets" },
  description,
  alternates: { canonical: url, types: { "application/rss+xml": `${SITE}/updates.xml` } },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "Updates from Toronto Gadgets", description, images: [{ url: `${SITE}${updates[0].image}`, alt: updates[0].alt }] },
};

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Blog", "@id": `${url}#blog`, name: "Toronto Gadgets updates", url, description, publisher: { "@id": `${SITE}/#localbusiness` },
    blogPost: updates.map((u) => ({ "@type": "BlogPosting", headline: u.title, url: `${url}/${u.slug}`, datePublished: u.date, image: `${SITE}${u.image}` })) },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Updates", item: url },
  ] },
];

export default function UpdatesPage() {
  return (
    <div className="mag gd">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-hub-head">
        <h1>What&apos;s <span className="it">new.</span></h1>
        <p className="gd-dek">Here's what we can help you with now: repairs, house calls and tested tech.</p>
      </header>
      <section className="shell up-grid" aria-label="Updates">
        {updates.map((u) => (
          <Link key={u.slug} href={`/updates/${u.slug}`} className="up-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u.image} alt="" width={1080} height={1080} loading="lazy" />
            <time dateTime={u.date}>{longDate(u.date)}</time>
            <h2>{u.title}</h2>
            <p>{u.description}</p>
          </Link>
        ))}
      </section>
      <GoogleFavourite />
    </div>
  );
}
