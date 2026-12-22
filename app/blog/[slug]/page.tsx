import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allGuides, extraBusiness, guideProducts } from "../all-guides";
import ProductCard from "../../shop/ProductCard";
import CompareTray from "../../compare/CompareTray";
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
const longDate = (d: string) => new Date(d).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await find(params);
  const url = `${SITE}${g.href}`;
  return {
    title: { absolute: g.seoTitle }, description: g.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title: g.title, description: g.description, url, publishedTime: g.date, modifiedTime: g.date, siteName: "Toronto Gadgets", locale: "en_CA", images: [{ url: "/brand/social-share.png", width: 1200, height: 630 }] },
  };
}

export default async function GuidePage({ params }: Props) {
  const g = await find(params);
  const url = `${SITE}${g.href}`;
  const products = guideProducts(g);
  const others = [...allGuides.filter((x) => x.slug !== g.slug && x.audience === g.audience), ...(g.audience === "business" ? extraBusiness : [])].slice(0, 4);
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description,
      datePublished: g.date, dateModified: g.date, mainEntityOfPage: url, inLanguage: "en-CA",
      image: [`${SITE}/tg-cut/${g.cut}.webp`, `${SITE}/brand/social-share.png`],
      author: { "@type": "Organization", name: "Toronto Gadgets", url: `${SITE}/about` },
      publisher: { "@type": "Organization", name: "Toronto Gadgets", url: SITE, logo: { "@type": "ImageObject", url: `${SITE}/brand/tg-symbol.png` } },
      ...(products.length ? { mentions: products.map(({ p }) => ({ "@type": "Product", name: p.name, url: `${SITE}/shop/${p.slug}` })) } : {}),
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
          <p className="gd-by">By <Link href="/about">Toronto Gadgets</Link> · <time dateTime={g.date}>{longDate(g.date)}</time> · {g.readTime}</p>
          {products.length > 0 && <a className="mbtn" href="#shop">See {products.length} in stock ↓</a>}
          {g.cta && <Link className="mbtn" href={g.cta.href}>{g.cta.label} →</Link>}
        </div>
        <div className="gd-art" aria-hidden="true">
          <span className="obj"><Image src={`/tg-cut/${g.cut}.webp`} alt="" width={720} height={720} priority sizes="(max-width:960px) 60vw, 34vw" /></span>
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
          <section id="quick" className="gd-quick"><h2>Quick answer</h2><p>{g.quick}</p></section>
          {g.sections.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`}>
              <h2>{s.title}</h2>
              {s.blocks.map((b, j) => {
                if ("p" in b) return <p key={j}>{b.p}</p>;
                if ("tip" in b) return <p key={j} className="gd-tip">{b.tip}</p>;
                if ("list" in b) return b.ordered
                  ? <ol key={j} className="gd-steps">{b.list.map((x) => <li key={x}>{x}</li>)}</ol>
                  : <ul key={j}>{b.list.map((x) => <li key={x}>{x}</li>)}</ul>;
                return (
                  <div key={j} className="gd-table" role="region" aria-label={`${s.title} table`} tabIndex={0}>
                    <table><thead><tr>{b.table.head.map((h, k) => <th key={k} scope="col">{h}</th>)}</tr></thead>
                      <tbody>{b.table.rows.map((r) => <tr key={r.join("|")}>{r.map((c, k) => k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{c}</td>)}</tr>)}</tbody></table>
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
