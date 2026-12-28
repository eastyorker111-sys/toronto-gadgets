import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RepairArt from "../RepairArt";
import QuoteWays from "../QuoteWays";
import RepairPicker from "../RepairPicker";
import { allGuides } from "../../blog/all-guides";
import { REPAIR_PAGES } from "../../data/repair-pages";
import { QUOTE_FAQ, quoteChannels } from "../../data/repairs";
import { EAST_YORK, HOUSE_CALLS, areaServed } from "../../data/service-areas";
import "../../magazine.css";
import "../../blog/guides.css";
import "../../used/used.css";
import "../repairs.css";

const SITE = "https://torontogadgets.com";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return REPAIR_PAGES.map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return REPAIR_PAGES.find((p) => p.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return {
    title: { absolute: `${p.seo} | Toronto Gadgets` },
    description: `${p.intro} House calls, pick-up and drop-off across Toronto and the GTA.`,
    alternates: { canonical: `${SITE}/repairs/${p.slug}` },
    openGraph: { type: "website", siteName: "Toronto Gadgets", url: `${SITE}/repairs/${p.slug}`, title: `${p.title} in Toronto`, description: p.intro, images: [{ url: `${SITE}/repairs/repairs-card.jpg`, width: 1200, height: 900, alt: "Toronto Gadgets repairs: phones, laptops, Macs and desktops" }] },
  };
}

export default async function RepairDevicePage({ params }: Props) {
  const p = await find(params);
  const url = `${SITE}/repairs/${p.slug}`;
  const guide = allGuides.find((g) => g.cta?.href === `/repairs/${p.slug}`);
  const faq: [string, string][] = [
    QUOTE_FAQ,
    ["How much will it cost?", "It depends on the model and the part. Send us both and we'll give you a price and the timing before any work starts."],
    ["Can you come to me, or pick it up?", "Yes. We do house calls and pick-up from Etobicoke to Scarborough, and up to Vaughan and Markham. Tell us your area and we'll give you a price first."],
    ...p.faq,
  ];
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Service", name: `${p.title} in Toronto`, serviceType: p.title, url, description: p.intro,
      provider: { "@id": `${SITE}/#localbusiness` }, areaServed, availableChannel: quoteChannels(url),
      hasOfferCatalog: { "@type": "OfferCatalog", name: p.title, itemListElement: p.heads.map((name, i) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name, description: p.problems[i][1] } })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Repairs", item: `${SITE}/repairs` },
      { "@type": "ListItem", position: 3, name: p.title, item: url },
    ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
          <h1>{p.title} in Toronto</h1>
          <p className="gd-dek">{p.intro}</p>
          <div className="acts">
            <a className="mbtn" href="#ask">Get a repair quote →</a>
            <a className="mbtn o" href="tel:+14372376895">Call (437) 237-6895</a>
          </div>
        </div>
        <div className="rp-one" aria-hidden="true"><RepairArt name={p.art} priority /></div>
      </header>

      <QuoteWays what={p.title} />

      <section className="shell rp-list">
        <div className="kick"><span>What we fix</span><Link href={HOUSE_CALLS}>House calls, pick-up or drop-off →</Link></div>
        <ul>{p.problems.map(([t, d], i) => <li key={t}><h2>{p.heads[i]}</h2><p>{d}</p></li>)}</ul>
        <p className="mag-note">{p.models}</p>
      </section>

      <RepairPicker device={p.title} problems={p.problems.map(([t]) => t)} />

      <section className="shell"><div className="rp-tip"><h2>{p.check[0]}</h2><p>{p.check[1]}</p>{guide && <p><Link href={guide.href} style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>{guide.title} →</Link></p>}</div></section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions</span></div>
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="shell us-more">
        <div className="kick"><span>Other repairs</span><Link href="/repairs">All repairs →</Link></div>
        <div className="us-links"><Link href={EAST_YORK}>Repairs in East York</Link>{REPAIR_PAGES.filter((o) => o.slug !== p.slug).map((o) => <Link key={o.slug} href={`/repairs/${o.slug}`}>{o.short}</Link>)}</div>
        <p className="mag-note">Toronto Gadgets is an independent repair and resale business, not affiliated with or authorized by Apple, Samsung, Google or the other brands we repair.</p>
      </section>
    </div>
  );
}
