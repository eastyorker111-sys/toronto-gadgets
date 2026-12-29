import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "../../shop/ProductCard";
import { groupByModel, money, shopItems } from "../../lib/shop";
import { MODEL_GUIDES, guideBySlug, guideFaq } from "../../data/model-guides";
import { comparesFor } from "../../data/model-compare";
import { REPAIR_PAGES } from "../../data/repair-pages";
import "../../shop/shop.css";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../models.css";

const SITE = "https://torontogadgets.com";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return MODEL_GUIDES.map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return guideBySlug(slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await find(params);
  return {
    title: { absolute: `${g.name} Specs: Max RAM, SSD Slots, Charger & Weight` },
    description: `${g.name} specs: ${g.ram} RAM, ${g.ssd} SSD, ${g.charger} charger, ${g.battery} battery, ${g.weight.replace(/^From/, "from")}. Checked against the ${g.brand} spec sheet. Upgrades, repairs and used ones for sale in Toronto.`,
    alternates: { canonical: `${SITE}/models/${g.slug}` },
  };
}

export default async function ModelGuidePage({ params }: Props) {
  const g = await find(params);
  const list = shopItems.filter((i) => i.stock !== 0 && g.match.test(i.name));
  const groups = groupByModel(list).map(({ items }) => ({ p: items[0], options: items })).sort((a, b) => a.p.price - b.p.price);
  const faq = guideFaq(g);
  const repair = REPAIR_PAGES.find((r) => r.slug === g.repair);
  const url = `${SITE}/models/${g.slug}`;
  const facts: [string, string, string][] = [
    ["Max RAM", g.ram, g.ramNote],
    ["SSD", g.ssd, g.ssdNote],
    ["Charger", g.charger, g.chargerNote],
    ["Battery", g.battery, g.batteryNote],
    ["Windows 11", g.win11, g.win11Note],
    ["Screen and weight", g.screen, g.weight],
  ];
  const compares = comparesFor(g.slug);
  const others = MODEL_GUIDES.filter((o) => o.slug !== g.slug && o.brand === g.brand);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "TechArticle", headline: `${g.name} specs: max RAM, SSD and charger`, url, inLanguage: "en-CA",
      about: { "@type": "Thing", name: g.name },
      author: { "@id": `${SITE}/#organization` }, publisher: { "@id": `${SITE}/#organization` }, isBasedOn: g.source.url, dateModified: "2026-12-22" },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Model guides", item: `${SITE}/models` },
      { "@type": "ListItem", position: 3, name: g.name, item: url },
    ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];

  return (
    <div className="mag gd used mg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/models">Model guides</Link></nav>
          <h1>{g.name} specs: max RAM, SSD and charger</h1>
          <p className="gd-dek">What owners ask about the {g.name}, a {g.kind}, checked against {g.brand}&apos;s own spec sheet. Toronto Gadgets upgrades and repairs it in East York and sells used, tested ones with a 15-day warranty, across Toronto, the GTA and Canada.</p>
          <div className="acts">
            <Link className="mbtn" href={`/repairs/${g.repair}#quote`}>Send a picture, get a quote →</Link>
            {list.length > 0 && <a className="mbtn o" href="#stock">{list.length} in stock</a>}
          </div>
        </div>
        <div />
      </header>

      <section className="shell mg-facts" aria-label="Quick answers">
        <div className="kick"><span>Quick answers</span><a href={g.source.url} rel="nofollow noopener" target="_blank">Source: {g.source.label} ↗</a></div>
        <div className="mg-grid">
          {facts.map(([k, v, n]) => (
            <div key={k}><b>{k}</b><span>{v}</span><p>{n}</p></div>
          ))}
        </div>
      </section>

      <section className="shell gd-shop" id="stock">
        <div className="kick"><span>{list.length ? `${g.name} in stock now` : `No ${g.name} in stock right now`}</span><Link href={g.family ? `/used/${g.family}` : "/shop"}>See similar laptops →</Link></div>
        {groups.length > 0
          ? <div className="product-grid">{groups.map(({ p, options }, i) => <ProductCard key={p.id} p={p} options={options} priority={i < 2} />)}</div>
          : <p className="us-empty">We get them in often. <Link href={`/request?model=${encodeURIComponent(g.name)}`}>Ask us to find one</Link>, or <Link href="/find">see what fits you</Link>.</p>}
      </section>

      <section className="shell mg-help">
        <div>
          <h2>Upgrade or repair your {g.name}</h2>
          <p>{g.ramUpgradable === "no" ? "The memory is fixed, but the SSD, battery, screen, keyboard and charging port can be replaced." : "We add RAM, fit a bigger SSD and copy your files, or fix the screen, battery, keyboard and charging port."} Send a picture of the problem and the model label. You get a price before any work starts.</p>
        </div>
        <div className="mg-help-acts">
          <Link className="mbtn c" href={`/repairs/${g.repair}#quote`}>{repair ? repair.title : "Get a quote"} →</Link>
          <Link className="mbtn o" href="/repair-or-replace">Repair or replace? →</Link>
        </div>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Owners ask</span><span>{faq.length}</span></div>
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      {compares.length > 0 && (
        <section className="shell us-more">
          <div className="kick"><span>Not sure it&apos;s the right one?</span></div>
          <div className="us-links">{compares.map((c) => <Link key={c.slug} href={`/models/compare/${c.slug}`}>Compare {c.short}</Link>)}</div>
        </section>
      )}

      <section className="shell us-more">
        <div className="kick"><span>More {g.brand} model guides</span><Link href="/models">All models →</Link></div>
        <div className="us-links">{others.map((o) => <Link key={o.slug} href={`/models/${o.slug}`}>{o.name}</Link>)}</div>
        <p className="mag-note">Toronto Gadgets is an independent shop in East York, Toronto, not affiliated with {g.brand}. Specs come from {g.brand}&apos;s published spec sheet; versions differ, so we check your unit before any upgrade.{list.length ? ` Prices from ${money(Math.min(...list.map((i) => i.price)))}.` : ""}</p>
      </section>
    </div>
  );
}
