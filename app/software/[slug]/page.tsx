import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SoftwareStock from "../SoftwareStock";
// @ts-ignore plain JS module shared with the tests
import { PROGRAMS } from "../../../shop/software.mjs";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../../models/models.css";
import "../software.css";

const SITE = "https://torontogadgets.com";
type Program = {
  slug: string; name: string; version: string; maker: string; kind: string; tiers: [string, string]; quick: string; extra?: string; ours?: string;
  source: { url: string; updated?: string }; also?: { label: string; url: string }; checked: string; table: [string, string, string][]; faq: [string, string][];
};
const list = PROGRAMS as unknown as Program[];
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return list.map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => { const { slug } = await params; return list.find((p) => p.slug === slug) ?? notFound(); };
const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return {
    title: { absolute: `Laptops for ${p.name} in Toronto: What You Need | Toronto Gadgets` },
    description: `${p.version} asks for ${p.table[0][1]} of memory${p.table[0][2] === p.table[0][1] ? "" : ` and recommends ${p.table[0][2]}`}. See ${p.maker}'s full list and the tested laptops in our Toronto shop that fit it.`,
    alternates: { canonical: `${SITE}/software/${p.slug}` },
  };
}

export default async function Page({ params }: Props) {
  const p = await find(params);
  const url = `${SITE}/software/${p.slug}`;
  const title = `Which laptop runs ${p.name}?`;
  const others = list.filter((o) => o.slug !== p.slug).sort((a, b) => Number(b.kind === p.kind) - Number(a.kind === p.kind));
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "TechArticle", headline: title, description: p.quick, url, inLanguage: "en-CA",
      about: { "@type": "SoftwareApplication", name: p.name, operatingSystem: "Windows" },
      author: { "@id": `${SITE}/#organization` }, publisher: { "@id": `${SITE}/#organization` }, isBasedOn: p.source.url, datePublished: "2027-01-01", dateModified: p.checked },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Will it run my software?", item: `${SITE}/software` },
      { "@type": "ListItem", position: 3, name: p.name, item: url }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used mg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/software">Will it run my software?</Link></nav>
        <h1>{title}</h1>
        <p className="gd-dek">{p.quick}{p.extra && ` ${p.extra}`}</p>
      </header>

      <section className="shell mg-specs mg-vs" id="needs">
        <h2>What {p.version} needs</h2>
        <div className="gd-table">
          <table>
            <thead><tr><td />{p.tiers.map((t) => <th key={t} scope="col">{t}</th>)}</tr></thead>
            <tbody>{p.table.map(([label, low, high]) => (
              <tr key={label}><th scope="row">{label}</th><td data-l={p.tiers[0]}>{low}</td><td data-l={p.tiers[1]}>{high}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p className="mg-src">From <a href={p.source.url} rel="nofollow noopener" target="_blank">{p.maker}&apos;s own page</a>{p.also && <> and the <a href={p.also.url} rel="nofollow noopener" target="_blank">{p.also.label}</a></>}{p.source.updated && `, updated ${p.source.updated}`}. We read it on {day(p.checked)}. {p.ours}</p>
      </section>

      <SoftwareStock slug={p.slug} />

      <section className="shell us-more">
        <p className="mag-note">We compare each listing with {p.maker}&apos;s list. We haven&apos;t run {p.name} on each laptop, and the program isn&apos;t included. Not sure which Windows is on it? Ask us before you buy.</p>
        <p className="us-help"><Link className="tg-btn" href="/contact">Ask us about your project</Link><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {p.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="shell us-more">
        <div className="kick"><span>Use something else too?</span><Link href="/software">All programs →</Link></div>
        <div className="us-links">{others.map((o) => <Link key={o.slug} href={`/software/${o.slug}`}>{o.name}</Link>)}</div>
        <p className="mag-note">Toronto Gadgets is an independent shop, not affiliated with {p.maker} or the laptop brands on this page.</p>
      </section>
    </div>
  );
}
