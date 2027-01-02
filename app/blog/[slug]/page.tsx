import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import GuideVideoPlayer from "../../videos/GuideVideoPlayer";
import seconds from "../../data/video-seconds.json";
import { allGuides, extraBusiness, guideImage, guideProducts, videoAlt } from "../all-guides";
import { LANG_GUIDES, LANG_TOPICS, langOf, topicAlternates } from "../../data/language-guides";
import ProductCard from "../../shop/ProductCard";
import CompareTray from "../../compare/CompareTray";
import GoogleFavourite from "../../components/GoogleFavourite";
import "../../shop/shop.css";
import "../../shop/tools.css";
import "../../magazine.css";
import "../guides.css";

const SITE = "https://torontogadgets.com";
export const dynamicParams = false;
export function generateStaticParams() { return allGuides.map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const g = allGuides.find((x) => x.slug === slug);
  if (!g) notFound();
  return g;
};
/** Turns [words](/path) into a link; only pages on this site. */
const withLinks = (t: string) => t.split(/(\[[^\]]+\]\(\/[^)]*\))/).map((x, i) => {
  const m = x.match(/^\[([^\]]+)\]\((\/[^)]*)\)$/);
  return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : x;
});
const longDate = (d: string) => new Date(d).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await find(params);
  const url = `${SITE}${g.href}`;
  const topic = LANG_TOPICS.find((t) => t.english === g.href);
  return {
    title: { absolute: g.seoTitle }, description: g.description, keywords: g.keywords,
    alternates: { canonical: url, ...(topic ? { languages: topicAlternates(SITE, topic.path) } : {}) },
    openGraph: { type: "article", title: g.title, description: g.description, url, publishedTime: g.date, modifiedTime: g.updated ?? g.date, siteName: "Toronto Gadgets", locale: "en_CA", tags: g.keywords, images: [g.video ? { url: `${SITE}${guideImage(g)}`, width: 1080, height: 1080, alt: videoAlt({ ...g, video: g.video }) } : { url: "/brand/social-share.png", width: 1200, height: 630 }] },
  };
}

export default async function GuidePage({ params }: Props) {
  const g = await find(params);
  const url = `${SITE}${g.href}`;
  const products = guideProducts(g);
  const topic = LANG_TOPICS.find((t) => t.english === g.href);
  const others = [...allGuides.filter((x) => x.slug !== g.slug && x.audience === g.audience), ...(g.audience === "business" ? extraBusiness : [])].slice(0, 4);
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description,
      datePublished: g.date, dateModified: g.updated ?? g.date, mainEntityOfPage: url, inLanguage: "en-CA",
      ...(g.keywords ? { keywords: g.keywords.join(", ") } : {}),
      ...(g.video ? { video: { "@type": "VideoObject", "@id": `${SITE}/videos/${g.slug}#video`, name: g.video.title, description: videoAlt({ ...g, video: g.video }), url: `${SITE}/videos/${g.slug}`, thumbnailUrl: `${SITE}/videos/${g.slug}.jpg`, contentUrl: `${SITE}/videos/${g.slug}.mp4`, uploadDate: `${g.date}T12:00:00-05:00`, duration: `PT${(seconds as Record<string, number>)[g.slug]}S` } } : {}),
      image: [...(guideImage(g) ? [`${SITE}${guideImage(g)}`] : []), `${SITE}/tg-cut/${g.cut}.webp`, `${SITE}/brand/social-share.png`],
      author: { "@type": "Organization", name: "Toronto Gadgets", url: `${SITE}/about` },
      publisher: { "@type": "Organization", name: "Toronto Gadgets", url: SITE, logo: { "@type": "ImageObject", url: `${SITE}/brand/tg-symbol.png` } },
      ...(products.length ? { mentions: products.map(({ p }) => ({ "@type": "Thing", name: p.name, url: `${SITE}/shop/${p.slug}` })) } : {}),
    },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE}/blog` },
      { "@type": "ListItem", position: 3, name: g.title, item: url },
    ] },
    ...(g.faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : []),
  ];

  return (
    <div className="mag gd">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/blog">Guides</Link></nav>
          <p className="gd-kicker">{g.kicker}</p>
          <h1>{g.title}</h1>
          <p className="gd-dek">{g.dek}</p>
          <p className="gd-by">By <Link href="/about">Toronto Gadgets</Link> · {g.updated ? "Updated " : ""}<time dateTime={g.updated ?? g.date}>{longDate(g.updated ?? g.date)}</time> · {g.readTime}</p>
          {products.length > 0 && <a className="mbtn" href="#shop">See {products.length} in stock ↓</a>}
          {g.cta && <Link className="mbtn" href={g.cta.href}>{g.cta.label} →</Link>}
        </div>
        <div className="gd-art">
          <span className="obj"><Image src={`/tg-cut/${g.cut}.webp`} alt={g.cutAlt} width={720} height={720} priority sizes="(max-width:960px) 60vw, 34vw" /></span>
          <span className="sh" />
        </div>
      </header>

      <div className="shell gd-body">
        <aside className="gd-toc" aria-label="In this guide">
          <strong>In this guide</strong>
          <ol>
            <li><a href="#quick">Quick answer</a></li>
            {g.sections.map((s, i) => <li key={s.title}><a href={`#s${i + 1}`}>{s.title}</a></li>)}
            {products.length > 0 && <li><a href="#shop">In stock now</a></li>}
            {g.faq.length > 0 && <li><a href="#faq">Questions</a></li>}
          </ol>
        </aside>
        <article className="gd-prose">
          {g.worry && <p className="gd-worry">{withLinks(g.worry)}</p>}
          {topic && <nav className="gd-langs" aria-label="Read this in your language">{LANG_GUIDES.map((l) => <Link key={l.slug} href={`/languages/${l.slug}/${topic.path}`} hrefLang={langOf(l).code} lang={langOf(l).code}>{langOf(l).name}</Link>)}</nav>}
          <section id="quick" className="gd-quick"><h2>Quick answer</h2><p>{g.quick}</p></section>
          {g.video && <GuideVideoPlayer slug={g.slug} video={g.video} link />}
          {g.sections.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`}>
              <h2>{s.title}</h2>
              {s.blocks.map((b, j) => {
                if ("p" in b) return <p key={j}>{withLinks(b.p)}</p>;
                if ("tip" in b) return <p key={j} className="gd-tip">{withLinks(b.tip)}</p>;
                if ("list" in b) return b.ordered
                  ? <ol key={j} className="gd-steps">{b.list.map((x) => <li key={x}>{withLinks(x)}</li>)}</ol>
                  : <ul key={j}>{b.list.map((x) => <li key={x}>{withLinks(x)}</li>)}</ul>;
                return (
                  <div key={j} className={b.table.fit ? "gd-table fit" : "gd-table"} role="region" aria-label={`${s.title} table`} tabIndex={0}>
                    <table><thead><tr>{b.table.head.map((h, k) => <th key={k} scope="col">{h}</th>)}</tr></thead>
                      <tbody>{b.table.rows.map((r) => <tr key={r.join("|")}>{r.map((c, k) => k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{withLinks(c)}</td>)}</tr>)}</tbody></table>
                  </div>
                );
              })}
            </section>
          ))}
          {g.sources && g.sources.length > 0 && (
            <section className="gd-sources"><h2>Sources</h2><ul>{g.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a></li>)}</ul><p>Specs and support dates can change. Check the source for the exact model.</p></section>
          )}
        </article>
      </div>

      {products.length > 0 && g.shop && (
        <section className="shell gd-shop" id="shop">
          <div className="kick"><span>{g.shop.title}</span><Link href={g.shop.href}>See the whole shop →</Link></div>
          <div className="product-grid">{products.map(({ p, options }) => <ProductCard key={p.id} p={p} options={options} />)}</div>
          <p className="mag-note">Tested in Toronto · 15-day warranty · free pickup or Canada Post tracked shipping. Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.</p>
        </section>
      )}

      {g.faq.length > 0 && (
        <section className="shell gd-faq" id="faq">
          <div className="kick"><span>Questions</span><span>{g.faq.length}</span></div>
          {g.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      )}

      <GoogleFavourite />

      <section className="shell gd-more">
        <div className="kick"><span>Keep reading</span><Link href="/blog">All guides →</Link></div>
        <div className="mag-index">
          {others.map((o) => (
            <Link key={o.href} href={o.href}><h3>{o.title}</h3><small>{o.kicker}</small><span className="pr">{o.readTime}</span></Link>
          ))}
        </div>
      </section>
      <CompareTray />
    </div>
  );
}
