import type { Metadata } from "next";
import Link from "next/link";
import Review from "../Review";
import { notFound } from "next/navigation";
import { LANG_PAGES, langBySlug } from "../../data/languages";
import { LANG_TOPICS, langGuideBySlug } from "../../data/language-guides";
import firstLaptop from "../../data/first-laptop.json";
import "../../magazine.css";
import "../../blog/guides.css";
import "../languages.css";

const SITE = "https://torontogadgets.com";
const WHATSAPP = "https://api.whatsapp.com/send?phone=14372376895";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return LANG_PAGES.map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return langBySlug(slug) ?? notFound();
};
const alternates = Object.fromEntries([["en-CA", `${SITE}/repairs`], ...LANG_PAGES.map((l) => [l.code, `${SITE}/languages/${l.slug}`])]);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await find(params);
  return {
    title: { absolute: l.title },
    description: l.description,
    keywords: l.keywords,
    alternates: { canonical: `${SITE}/languages/${l.slug}`, languages: alternates },
    openGraph: { type: "website", siteName: "Toronto Gadgets", url: `${SITE}/languages/${l.slug}`, title: l.title, description: l.description, locale: l.code, images: [{ url: `${SITE}/opengraph-image`, width: 1200, height: 630, alt: "Toronto Gadgets" }] },
  };
}

export default async function LanguagePage({ params }: Props) {
  const l = await find(params);
  const guide = langGuideBySlug(l.slug);
  const first = firstLaptop.find((x) => x.slug === l.slug);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "WebPage", name: l.title, url: `${SITE}/languages/${l.slug}`, inLanguage: l.code,
    description: l.description, about: { "@id": `${SITE}/#localbusiness` },
    mainEntity: { "@type": "ItemList", itemListElement: l.services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s })) },
  };
  return (
    <div className="mag gd lg" lang={l.code} dir={l.dir}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb" dir="ltr" lang="en"><Link href="/">Home</Link><span>/</span><Link href="/languages">Languages</Link><span>/</span><span>{l.english}</span></nav>
          <h1>{l.h1}</h1>
          <p className="gd-dek">{l.intro}</p>
          <div className="acts">
            <a className="mbtn" href={WHATSAPP} target="_blank" rel="noopener noreferrer">{l.ctaWhatsApp}</a>
            <Link className="mbtn o" href="/repairs#quote">{l.ctaPhoto}</Link>
            <a className="mbtn o" href="tel:+14372376895" dir="ltr">(437) 237-6895</a>
          </div>
        </div>
        <div />
      </header>
      {guide && <section className="shell lg-guides">{LANG_TOPICS.map((t) => <Link key={t.path} href={`/languages/${l.slug}/${t.path}`}>{guide[t.key].h1}</Link>)}{first && <Link href={`/first-laptop-canada/${l.slug}`}>{first.h1}</Link>}</section>}
      <section className="shell lg-points">
        {l.points.map(([h, p]) => <div key={h}><h2>{h}</h2><p>{p}</p></div>)}
      </section>
      <section className="shell lg-services">
        <ul>{l.services.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="lg-side">
          <p className="lg-reply">{l.reply}</p>
          <Link className="mbtn c" href={l.shop ?? "/shop"}>{l.ctaShop} →</Link>
        </div>
      </section>
      <section className="shell us-more">
        <p className="mag-note">{l.independent}</p>
        <nav className="lg-others" aria-label="Languages" dir="ltr" lang="en">
          <Link href="/repairs" hrefLang="en">English</Link>
          {LANG_PAGES.map((o) => <Link key={o.slug} href={`/languages/${o.slug}`} hrefLang={o.code} lang={o.code} aria-current={o.slug === l.slug ? "page" : undefined}>{o.name}</Link>)}
        </nav>
      </section>
      <Review l={l} />
    </div>
  );
}
