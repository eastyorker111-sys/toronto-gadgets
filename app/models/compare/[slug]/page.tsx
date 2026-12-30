import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "../../../shop/ProductCard";
import { groupByModel, money, shopItems } from "../../../lib/shop";
import type { ModelGuide } from "../../../data/model-guides";
import { MODEL_COMPARES, compareBySlug, compareModels } from "../../../data/model-compare";
import "../../../shop/shop.css";
import "../../../magazine.css";
import "../../../blog/guides.css";
import "../../../used/used.css";
import "../../models.css";

const SITE = "https://torontogadgets.com";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return MODEL_COMPARES.map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return compareBySlug(slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params);
  const prices = shopItems.filter((i) => i.stock !== 0 && compareModels(c).some((g) => g.match.test(i.name))).map((i) => i.price);
  return { title: { absolute: c.seoTitle }, description: `${c.description}${prices.length ? ` In stock in Toronto from ${money(Math.min(...prices))}.` : ""}`, alternates: { canonical: `${SITE}/models/compare/${c.slug}` } };
}

const MORE_RAM = { yes: "Yes", no: "No, it's built in", depends: "Depends on the version" } as const;
const ROWS: [string, (g: ModelGuide) => string][] = [
  ["Chip", (g) => g.chip ?? "See maker"],
  ["Screen", (g) => g.screen],
  ["Weight", (g) => g.weight],
  ["Max RAM", (g) => g.ram],
  ["Can you add RAM?", (g) => MORE_RAM[g.ramUpgradable]],
  ["SSD", (g) => g.ssd],
  ["Battery", (g) => g.battery],
  ["Charger", (g) => g.charger],
  ["Windows 11", (g) => (g.brand === "Apple" ? "See macOS" : g.win11)],
  ["Newest macOS", (g) => (g.brand === "Apple" ? g.win11 : "See Windows")],
];

export default async function ComparePage({ params }: Props) {
  const c = await find(params);
  const models = compareModels(c);
  const url = `${SITE}/models/compare/${c.slug}`;
  const list = shopItems.filter((i) => i.stock !== 0 && models.some((g) => g.match.test(i.name)));
  const groups = groupByModel(list).map(({ items }) => ({ p: items[0], options: items })).sort((a, b) => a.p.price - b.p.price);
  const others = MODEL_COMPARES.filter((o) => o.slug !== c.slug);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "TechArticle", headline: c.title, description: c.description, url, inLanguage: "en-CA",
      about: models.map((g) => ({ "@type": "Thing", name: g.name })),
      author: { "@id": `${SITE}/#organization` }, publisher: { "@id": `${SITE}/#organization` },
      isBasedOn: models.map((g) => g.source.url), datePublished: "2026-12-29", dateModified: "2026-12-29" },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Laptop specs", item: `${SITE}/models` },
      { "@type": "ListItem", position: 3, name: c.short, item: url }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used mg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/models">Laptop specs</Link></nav>
        <h1>{c.title}</h1>
      </header>
      <section className="shell"><div className="gd-quick"><h2>The short answer</h2><p>{c.quick}</p></div></section>

      <section className="shell mg-specs mg-vs">
        <h2>Side by side</h2>
        <div className="gd-table">
          <table>
            <thead><tr><td />{models.map((g, i) => <th key={g.slug} scope="col"><Link href={`/models/${g.slug}`}>{c.labels[i]}</Link></th>)}</tr></thead>
            <tbody>{ROWS.filter(([, get]) => !models.some((g) => get(g).startsWith("See ")) && !models.every((g) => get(g) === "None")).map(([label, get]) => (
              <tr key={label}><th scope="row">{label}</th>{models.map((g, i) => <td key={g.slug} data-l={c.labels[i]}>{get(g)}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
        <p className="mg-src">From each maker&apos;s own documents: {models.map((g, i) => <span key={g.slug}>{i > 0 && ", "}<a href={g.source.url} rel="nofollow noopener" target="_blank">{c.labels[i]}</a></span>)}. Versions of the same model can differ, so ask us about the exact one.</p>
      </section>

      <section className="shell mg-pick">
        {c.pick.map(([h, why]) => <div key={h}><h2>{h}</h2><ul>{why.map((w) => <li key={w}>{w}</li>)}</ul></div>)}
      </section>

      <section className="shell gd-shop" id="stock">
        <div className="kick"><span>{groups.length ? "Here today" : "None of these here today"}</span><Link href={c.used.href}>{c.used.label} →</Link></div>
        {groups.length > 0
          ? <div className="product-grid">{groups.slice(0, 8).map(({ p, options }, i) => <ProductCard key={p.id} p={p} options={options} priority={i < 2} />)}</div>
          : <p className="us-empty"><Link href={`/request?model=${encodeURIComponent(models[0].name)}`}>Tell us which one you want</Link> and we&apos;ll look for it.</p>}
        {groups.length > 0 && <p className="mag-note">We checked each one by hand before we listed it. It comes with a 15-day warranty, because we know our products.</p>}
        <p className="us-help"><Link className="tg-btn" href="/find">Help me choose</Link><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {c.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="shell us-more">
        <div className="kick"><span>Still deciding?</span><Link href="/models">All laptop specs →</Link></div>
        <div className="us-links">
          {c.read && <Link href={c.read.href}>{c.read.label}</Link>}
          {others.map((o) => <Link key={o.slug} href={`/models/compare/${o.slug}`}>{o.short}</Link>)}
        </div>
        <p className="mag-note">Toronto Gadgets is an independent shop in East York, Toronto, not affiliated with the brands on this page.</p>
      </section>
    </div>
  );
}
