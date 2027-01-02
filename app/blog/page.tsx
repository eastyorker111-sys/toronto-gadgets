import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { allGuides, extraBusiness, guideProducts } from "./all-guides";
import GoogleFavourite from "../components/GoogleFavourite";
import "../shop/shop.css";
import "../magazine.css";
import "./guides.css";

const SITE = "https://torontogadgets.com";
export const metadata: Metadata = {
  title: { absolute: "Laptop Buying & Repair Guides for Toronto | Toronto Gadgets" },
  description:
    "Plain-English guides from Toronto: how to choose a used laptop or Surface Pro, and what to do first when a phone, iPad, MacBook or hard drive breaks.",
  alternates: { canonical: `${SITE}/blog` },
  openGraph: { type: "website", title: "Buying guides | Toronto Gadgets", description: "Pick the right laptop, check it like a pro, and save.", url: `${SITE}/blog`, images: [{ url: "/brand/social-share.png", width: 1200, height: 630 }] },
};

const home = allGuides.filter((g) => g.audience === "home");
const business = [...allGuides.filter((g) => g.audience === "business"), ...extraBusiness];
const [lead, ...rest] = home;

export default function GuidesHub() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: "Toronto Gadgets buying guides", url: `${SITE}/blog`,
      hasPart: allGuides.map((g) => ({ "@type": "Article", headline: g.title, url: `${SITE}${g.href}`, datePublished: g.date })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE}/blog` },
    ] },
  ];
  return (
    <div className="mag gd">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-hub-head">
        <p className="gd-kicker">Guides</p>
        <h1>Buy smarter. <span className="it">Notes from our Toronto bench.</span></h1>
        <p className="gd-dek">Short, honest guides from the people who test every device we sell. What to check, which model to pick, and what to do first when something breaks. In a hurry? <Link href="/videos" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>Watch the 20-second videos</Link>.</p>
      </header>

      <section className="shell">
        <Link href={lead.href} className="gd-lead">
          <div className="gd-lead-copy">
            <p className="gd-kicker">{lead.kicker} · {lead.readTime}</p>
            <h2>{lead.title}</h2>
            <p>{lead.dek}</p>
            <span className="mbtn">Read the guide →</span>
          </div>
          <div className="gd-art" aria-hidden="true">
            <span className="obj"><Image src={`/tg-cut/${lead.cut}.webp`} alt="" width={720} height={720} priority sizes="(max-width:960px) 60vw, 34vw" /></span>
            <span className="sh" />
          </div>
        </Link>
      </section>

      <section className="shell gd-cards">
        {rest.map((g) => {
          const n = guideProducts(g, 99).length;
          return (
            <Link key={g.slug} href={g.href} className="gd-card">
              <span className="im" aria-hidden="true"><Image src={`/tg-cut/${g.cut}.webp`} alt="" width={420} height={420} sizes="(max-width:600px) 60vw, 22vw" /></span>
              <p className="gd-kicker">{g.kicker} · {g.readTime}</p>
              <h2>{g.title}</h2>
              <p>{g.dek}</p>
              {n > 0 && <small>{n} {n === 1 ? "model" : "models"} in stock →</small>}
            </Link>
          );
        })}
      </section>

      <GoogleFavourite />

      <section className="shell gd-more">
        <div className="kick"><span>For business buyers</span><Link href="/contact#business">Get a quote →</Link></div>
        <div className="mag-index">
          {business.map((g) => (
            <Link key={g.href} href={g.href}><h3>{g.title}</h3><small>{g.kicker}</small><span className="pr">{g.readTime}</span></Link>
          ))}
        </div>
      </section>
    </div>
  );
}
