import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import Review from "../languages/Review";
import { langBySlug } from "../data/languages";
import { DATE, PAGES, SITE, SOURCES, TERMS, alternates, hrefOf, langFor, type FirstLaptop } from "./data";
import "../magazine.css";
import "../blog/guides.css";
import "../languages/languages.css";
import "./first-laptop.css";

const WHATSAPP = "https://api.whatsapp.com/send?phone=14372376895";

export function guideMetadata(p: FirstLaptop): Metadata {
  const url = SITE + hrefOf(p.slug);
  return {
    title: { absolute: p.title }, description: p.description, alternates: { canonical: url, languages: alternates },
    openGraph: { type: "article", siteName: "Toronto Gadgets", url, title: p.h1, description: p.description, locale: langFor(p.slug).code, publishedTime: DATE, images: [{ url: "/brand/social-share.png", width: 1200, height: 630 }] },
  };
}

export default function Guide({ p, children }: { p: FirstLaptop; children?: ReactNode }) {
  const l = langBySlug(p.slug), { code, dir } = langFor(p.slug), url = SITE + hrefOf(p.slug);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Article", headline: p.h1, description: p.description, inLanguage: code, datePublished: DATE, dateModified: DATE, mainEntityOfPage: url, image: `${SITE}/brand/social-share.png`,
      author: { "@type": "Organization", name: "Toronto Gadgets", url: `${SITE}/about` }, publisher: { "@id": `${SITE}/#localbusiness` } },
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: code, mainEntity: p.qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      ...(l ? [{ "@type": "ListItem", position: 2, name: l.name, item: `${SITE}/languages/${l.slug}` }] : []),
      { "@type": "ListItem", position: l ? 3 : 2, name: p.h1, item: url }] },
  ];
  return (
    <div className="mag gd lg fl" lang={code} dir={dir}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb">{l ? <><Link href="/languages" lang="en">Languages</Link><span>/</span><Link href={`/languages/${l.slug}`}>{l.name}</Link></> : <><Link href="/">Home</Link><span>/</span><Link href="/blog">Guides</Link></>}</nav>
          <h1>{p.h1}</h1>
          <p className="gd-dek">{p.intro}</p>
          <nav className="lg-others" aria-label="Languages" dir="ltr" lang="en">
            {PAGES.map((o) => { const x = langFor(o.slug); return <Link key={o.slug} href={hrefOf(o.slug)} hrefLang={x.code} lang={x.code} prefetch={false} aria-current={o === p ? "page" : undefined}>{x.name}</Link>; })}
          </nav>
        </div>
      </header>
      <section className="shell lg-worry fl-qa">{p.qa.map(([q, a]) => <div key={q}><h2>{q}</h2><p>{a}</p></div>)}</section>
      <section className="shell lg-services">
        <div><h2>{p.checkH}</h2><ol>{p.checks.map((c) => <li key={c}>{c}</li>)}</ol></div>
      </section>
      <section className="shell fl-words">
        <h2>{p.wordsH}</h2>
        <dl>{TERMS.map((t, i) => <div key={t}><dt lang="en" dir="ltr">{t}</dt><dd>{p.words[i]}</dd></div>)}</dl>
      </section>
      <section className="shell fl-us">
        <p>{p.us}</p>
        <p>{l ? l.reply : "Write to us in any of these languages. We reply in English, Urdu, Hindi, Punjabi and Arabic."}</p>
        <div className="acts">
          <a className="mbtn" href={WHATSAPP} target="_blank" rel="noopener noreferrer">{l ? l.ctaWhatsApp : "Ask us on WhatsApp"}</a>
          <Link className="mbtn o" href={l?.shop ?? "/shop?dept=computers"}>{l ? l.ctaShop : "See our laptops"}</Link>
          <a className="mbtn o" href="tel:+14372376895" dir="ltr">(437) 237-6895</a>
        </div>
      </section>
      {children}
      <section className="shell us-more">
        {l && <p className="mag-note">{l.independent}</p>}
        <p className="mag-note fl-src" lang="en" dir="ltr">Sources: {SOURCES.map(([t, h], i) => <span key={h}>{i > 0 && " · "}<a href={h} target="_blank" rel="noopener noreferrer">{t}</a></span>)}</p>
      </section>
      {l && <Review l={l} />}
    </div>
  );
}
