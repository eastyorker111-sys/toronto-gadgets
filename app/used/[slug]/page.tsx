import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "../../shop/ProductCard";
import CompareTray from "../../compare/CompareTray";
import PriceWatch from "../PriceWatch";
import { grade, groupByModel, money, photo, shopItems } from "../../lib/shop";
import { allGuides } from "../../blog/all-guides";
import { MODEL_GUIDES } from "../../data/model-guides";
import { USED_HELP } from "../../data/used-help";
// @ts-ignore plain JS module shared with the build scripts and the worker
import { FAMILIES, familyBySlug, familyHeading, familyItems } from "../../../shop/families.mjs";
import "../../shop/shop.css";
import "../../shop/tools.css";
import "../../magazine.css";
import "../../blog/guides.css";
import "../used.css";

const SITE = "https://torontogadgets.com";
type Family = { slug: string; name: string; plural?: string; intro: string; guide: string; match: (i: unknown) => boolean };
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return (FAMILIES as Family[]).map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const f = familyBySlug(slug) as Family | undefined;
  if (!f) notFound();
  return f;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await find(params);
  const list = familyItems(f, shopItems) as typeof shopItems;
  const low = list.length ? Math.min(...list.map((i) => i.price)) : 0;
  const h = familyHeading(f);
  return {
    title: { absolute: `${h} in Toronto${low ? ` from ${money(low)}` : ""} | Toronto Gadgets` },
    description: `${list.length ? `In stock now${low ? ` from ${money(low)}` : ""}.` : "Set a price watch and we'll tell you when one comes in."} Tested by hand and graded, 15-day warranty, free pickup in East York or Canada Post tracked shipping.`,
    alternates: { canonical: `${SITE}/used/${f.slug}` },
  };
}

const FAQ = (f: Family): [string, string][] => [
  ...(USED_HELP[f.slug]?.faq ?? []),
  ["What does tested and used mean?", "Each device is used, sourced locally, and checked by hand before we list it: screen, keyboard, battery, ports, Wi-Fi and camera. Then we give it a grade so you know its exact condition."],
  ["What do Grade A, B and C mean?", "Grade A (Excellent) is close to new with a battery at 80% or more. Grade B (Good) has light wear, battery 70% or more. Grade C (Fair) has visible wear, battery 60% or more. Open box and New are marked separately."],
  ["Can I see the exact unit before I buy?", "Yes. Text us at (437) 237-6895 and we'll send real photos of that unit, or pick it up in East York and check it in person."],
  ["Is there a warranty?", "Every device comes with our 15-day warranty. If it has a major defect, contact us within 15 days of delivery or pickup and we'll repair it, replace it or refund you."],
  ["Do you ship outside Toronto?", "Yes, anywhere in Canada with Canada Post, tracked. Pickup in East York, Toronto is free."],
];

export default async function UsedModelPage({ params }: Props) {
  const f = await find(params);
  const list = familyItems(f, shopItems) as typeof shopItems;
  const groups = groupByModel(list).map(({ items }) => ({ p: items[0], options: items })).sort((a, b) => a.p.price - b.p.price);
  const low = list.length ? Math.min(...list.map((i) => i.price)) : 0;
  const high = list.length ? Math.max(...list.map((i) => i.price)) : 0;
  const hero = [...list].sort((a, b) => Number(!a.float) - Number(!b.float) || a.price - b.price)[0];
  const heroImg = hero ? photo(hero) : null;
  const rows = groupByModel(list).map(({ items }) => ({
    name: items[0].name,
    grades: [...new Set(items.map((i) => grade(i.condition).label))].join(", "),
    from: Math.min(...items.map((i) => i.price)), slug: items.sort((a, b) => a.price - b.price)[0].slug,
  })).sort((a, b) => a.from - b.from);
  const guide = allGuides.find((g) => g.slug === f.guide);
  const pick = USED_HELP[f.slug]?.pick ?? [];
  // Checked facts for the exact models on this page (app/data/model-guides.ts).
  const specs = MODEL_GUIDES.filter((g) => g.family === f.slug || list.some((i) => g.match.test(i.name)));
  const others = (FAMILIES as Family[]).filter((o) => o.slug !== f.slug && familyItems(o, shopItems).length > 0);
  const heading = familyHeading(f);
  const faq = FAQ(f);
  const url = `${SITE}/used/${f.slug}`;
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: `${heading} in Toronto`, url, inLanguage: "en-CA",
      about: f.intro, isPartOf: { "@type": "WebSite", name: "Toronto Gadgets", url: SITE },
      mainEntity: { "@type": "ItemList", numberOfItems: list.length, itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/shop/${p.slug}`, name: p.name })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Shop by model", item: `${SITE}/used` },
      { "@type": "ListItem", position: 3, name: `${heading} in Toronto`, item: url },
    ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];

  return (
    <div className="mag gd used">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/used">Shop by model</Link></nav>
          <h1>{heading} in Toronto</h1>
          <p className="gd-dek">{f.intro} Every one is tested by hand and graded, with free pickup in East York or tracked Canada Post shipping.</p>
          <div className="us-stats">
            <div><b>{list.length ? "In stock now" : "None right now"}</b><small>updated with every shop refresh</small></div>
            {list.length > 0 && <div><b>{low === high ? money(low) : `${money(low)} – ${money(high)}`}</b><small>today&apos;s prices</small></div>}
            <div><b>15 days</b><small>warranty on each one</small></div>
          </div>
        </div>
        {heroImg && !heroImg.placeholder ? (
          <div className="gd-art" aria-hidden="true">
            <span className="obj">
              {heroImg.src.startsWith("/")
                ? <Image src={heroImg.src} alt="" width={720} height={720} priority sizes="(max-width:960px) 60vw, 34vw" />
                // eslint-disable-next-line @next/next/no-img-element
                : <img src={heroImg.src} alt="" />}
            </span>
            {heroImg.float && <span className="sh" />}
          </div>
        ) : <div />}
      </header>

      <section className="shell us-watch-row">
        <PriceWatch family={f.slug} name={f.name} />
      </section>

      <section className="shell gd-shop" id="shop">
        <div className="kick"><span>{list.length ? "In stock now" : "Nothing in stock right now"}</span><Link href="/shop">See the whole shop →</Link></div>
        {groups.length > 0
          ? <div className="product-grid">{groups.map(({ p, options }, i) => <ProductCard key={p.id} p={p} options={options} priority={i < 4} />)}</div>
          : <p className="us-empty">They sell fast. Set a price watch above and we&apos;ll tell you when the next one comes in, or <Link href={`/request?model=${encodeURIComponent(f.name)}`}>ask us to find one</Link>.</p>}
      </section>

      {rows.length > 1 && (
        <section className="shell us-compare">
          <div className="kick"><span>Compare what we have</span></div>
          <div className="gd-table" role="region" aria-label="Compare models in stock" tabIndex={0}>
            <table>
              <thead><tr><th>Model</th><th>Condition</th><th>From</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.name}><th><Link href={`/shop/${r.slug}`}>{r.name}</Link></th><td>{r.grades}</td><td>{money(r.from)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}

      {pick.length > 0 && (
        <section className="shell us-pick">
          <div className="kick"><span>Which one is right for you?</span><Link href="/find">Help me choose →</Link></div>
          <ul>{pick.map(([t, d]) => <li key={t}><h2>{t}</h2><p>{d}</p></li>)}</ul>
        </section>
      )}

      {specs.length > 0 && (
        <section className="shell us-compare">
          <div className="kick"><span>Memory, storage and weight</span><Link href="/models">All model guides →</Link></div>
          <div className="gd-table" role="region" aria-label="Memory, storage and weight by model" tabIndex={0}>
            <table>
              <thead><tr><th>Model</th><th>Most memory</th><th>Drive slots</th><th>Weight</th></tr></thead>
              <tbody>{specs.map((g) => (
                <tr key={g.slug}><th><Link href={`/models/${g.slug}`}>{g.name}</Link></th><td>{g.ram}</td><td>{g.ssd}</td><td>{g.weight}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <p className="mag-note">From the makers&apos; own spec sheets. The exact laptop you pick may have less memory fitted, so check its page.</p>
        </section>
      )}

      {guide && (
        <section className="shell us-guide">
          <Link href={`/blog/${guide.slug}`}><small>Buying guide</small><h3>{guide.title}</h3><span>Read the guide →</span></Link>
        </section>
      )}

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions</span><span>{faq.length}</span></div>
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="shell us-more">
        <div className="kick"><span>Shop by model</span><Link href="/used">All models →</Link></div>
        <div className="us-links">{others.map((o) => <Link key={o.slug} href={`/used/${o.slug}`}>{familyHeading(o).replace(/^Used /, "")}</Link>)}</div>
        <p className="mag-note">Toronto Gadgets is an independent reseller, not affiliated with the brands we sell. Devices are sourced locally, checked and graded.</p>
      </section>
      <CompareTray />
    </div>
  );
}
