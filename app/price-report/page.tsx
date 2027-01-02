import type { Metadata } from "next";
import Link from "next/link";
import "../magazine.css";
import "../blog/guides.css";
import "./report.css";
import data from "../data/price-report.json";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/price-report`;
const title = "Used laptop and memory prices in Canada: January 2027";
const description = "What used laptops and computer memory cost in Canada in January 2027. Dated figures from Statistics Canada, IDC and TrendForce, plus our own shop prices.";
const image = `${SITE}/updates/used-laptop-price-report-january-2027.png`;
const csv = `/press/used-laptop-prices-${data.date}.csv`;

export const metadata: Metadata = {
  title: { absolute: "Used Laptop Prices in Canada, January 2027 | Toronto Gadgets" },
  description,
  alternates: { canonical: url },
  openGraph: { type: "article", siteName: "Toronto Gadgets", locale: "en_CA", url, title, description, publishedTime: data.date, images: [{ url: image, width: 1080, height: 1080, alt: title }] },
};

const cad = (n: number) => n.toLocaleString("en-CA", { style: "currency", currency: "CAD", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const DDR5 = { low: 659.99, median: 858.99 };
const DDR4 = { low: 319.99, median: 399.99 };
const s32 = data.sizes.find((s) => s.ram === 32)!;
const s16 = data.sizes.find((s) => s.ram === 16)!;
const below = data.prices32.filter((p) => p < DDR5.median).length;

const S = {
  statcan: "https://www150.statcan.gc.ca/n1/daily-quotidien/260622/dq260622a-eng.htm",
  statcanChart: "https://www150.statcan.gc.ca/n1/daily-quotidien/260622/cg-a006-eng.htm",
  boc: "https://www.bankofcanada.ca/publications/mpr/mpr-2026-10-28/canadian-conditions/",
  apple: "https://mobilesyrup.com/2026/06/25/apple-raised-macbook-ipad-prices-canada/",
  idc: "https://www.idc.com/resource-center/blog/smartphones-and-pcs-forecast-to-drop-by-double-digits-in-2027/",
  trendforce: "https://www.trendforce.com/presscenter/news/20261229-13376.html",
  bls: "https://www.bls.gov/news.release/pdf/cpi.pdf",
  ram: "https://pricelatitude.com/ram-pricing/canada",
};
const Src = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Article", headline: title, description, image, datePublished: data.date, dateModified: data.date, inLanguage: "en-CA", mainEntityOfPage: url,
    author: { "@type": "Organization", name: "Toronto Gadgets", url: `${SITE}/about` }, publisher: { "@id": `${SITE}/#localbusiness` } },
  { "@context": "https://schema.org", "@type": "Dataset", name: "Toronto Gadgets used laptop asking prices, January 1, 2027", description: `Asking prices in Canadian dollars, before tax, of the ${data.all.count} used and open box laptops in stock at Toronto Gadgets on January 1, 2027, with memory, storage and condition.`,
    url, temporalCoverage: data.date, spatialCoverage: "Toronto, Ontario, Canada", isAccessibleForFree: true, creator: { "@type": "Organization", name: "Toronto Gadgets", url: SITE },
    distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE}${csv}` } },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: "Price report", item: url }] },
];

export default function PriceReport() {
  return (
    <div className="mag gd pr">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="shell pr-wrap">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Price report</span></nav>
        <h1>{title}</h1>
        <p className="gd-dek">If you&apos;ve looked at laptops lately, you&apos;ve seen the prices. Here is what the published numbers say, and what used laptops cost in our own shop on January 1.</p>
        <p className="gd-by">Toronto Gadgets · <time dateTime={data.date}>January 1, 2027</time> · Prices in Canadian dollars, before tax, unless we say otherwise</p>

        <div className="gd-prose">
          <section className="gd-quick">
            <h2>The short version</h2>
            <ul>
              <li>Computer equipment, software and supplies cost 3.9% more in May 2026 than a year earlier. It was the first yearly rise since 2020, Statistics Canada says.</li>
              <li>On December 26, the middle price of a new 32 GB DDR5-6000 desktop memory kit was {cad(DDR5.median)} on Newegg Canada.</li>
              <li>In our shop on January 1, the middle price of a whole used laptop with 32 GB of memory was {cad(s32.median)}. {below} of our {s32.count} cost less than that memory kit.</li>
              <li>Memory prices are still forecast to rise in early 2027, but more slowly.</li>
            </ul>
          </section>

          <section id="new">
            <h2>New computers cost more</h2>
            <p>For years, computers in Canada got cheaper. In <Src href={S.statcanChart}>Statistics Canada&apos;s monthly figures</Src>, which adjust for computers getting better, the price of computer equipment, software and supplies was 7.0% lower in December 2025 than a year before. By April 2026 the drop was only 0.2%. In May it turned into a <Src href={S.statcan}>3.9% increase</Src>. The agency pointed to higher prices for memory and solid-state drives, with demand from AI data centres.</p>
            <p>In October, the <Src href={S.boc}>Bank of Canada</Src> also said that demand for AI equipment had raised prices for digital computing equipment.</p>
            <p>You can see it on the price tag. <Src href={S.apple}>MobileSyrup reported</Src> these Canadian starting prices when Apple raised them on June 25, 2026:</p>
            <div className="gd-table"><table>
              <thead><tr><th>New Apple computer</th><th>Before</th><th>After</th><th>Change</th></tr></thead>
              <tbody>{([["MacBook Neo", 799, 949], ["MacBook Air", 1499, 1799], ["MacBook Pro", 2399, 2799], ["iMac", 1699, 2099]] as [string, number, number][]).map(([n, a, b]) => <tr key={n}><th>{n}</th><td>{cad(a)}</td><td>{cad(b)}</td><td>+{cad(b - a)} ({Math.round((b / a - 1) * 100)}%)</td></tr>)}</tbody>
            </table></div>
            <p>Worldwide, research firm <Src href={S.idc}>IDC said on December 2</Src> that average PC prices were up about 20% over the first three quarters of 2026. It expected the last quarter to be 34.8% higher than a year earlier.</p>
          </section>

          <section id="memory">
            <h2>What memory costs in Canada</h2>
            <p>These are prices for new desktop memory kits sold by Newegg Canada, collected by the price tracker <Src href={S.ram}>PriceLatitude</Src> and updated December 26, 2026.</p>
            <div className="gd-table"><table>
              <thead><tr><th>New 32 GB desktop kit</th><th>Lowest</th><th>Middle price</th><th>Listings</th></tr></thead>
              <tbody>
                <tr><th>DDR5, 6000 MHz</th><td>{cad(DDR5.low)}</td><td>{cad(DDR5.median)}</td><td>122</td></tr>
                <tr><th>DDR4, 3200 MHz (older type)</th><td>{cad(DDR4.low)}</td><td>{cad(DDR4.median)}</td><td>25</td></tr>
              </tbody>
            </table></div>
          </section>

          <section id="used">
            <h2>What used laptops cost in our shop</h2>
            <p><strong>These are our own numbers, from one shop.</strong> They are the asking prices of all {data.all.count} used and open box laptops and 2-in-1s we had in stock on January 1, 2027. They don&apos;t describe the whole Canadian market.</p>
            <div className="gd-table"><table>
              <thead><tr><th>Memory</th><th>Laptops</th><th>Lowest</th><th>Middle price</th><th>Highest</th></tr></thead>
              <tbody>
                {data.sizes.map((s) => <tr key={s.ram}><th>{s.ram} GB</th><td>{s.count}</td><td>{cad(s.low)}</td><td>{s.count < 5 ? "Too few" : cad(s.median)}</td><td>{cad(s.high)}</td></tr>)}
                <tr><th>All</th><td>{data.all.count}</td><td>{cad(data.all.low)}</td><td>{cad(data.all.median)}</td><td>{cad(data.all.high)}</td></tr>
              </tbody>
            </table></div>
            <p>Going from 16 GB to 32 GB moved our middle price from {cad(s16.median)} to {cad(s32.median)}. The laptops differ in age, processor and condition too, so memory is only part of that gap.</p>
            <p>{below} of our {s32.count} used laptops with 32 GB cost less than {cad(DDR5.median)}, the middle price of the new DDR5-6000 kit above. To be fair to the comparison: that kit is for a desktop, and many used laptops, including some of these, have the older DDR4 type. None of ours cost less than a typical DDR4 kit.</p>
            <p><a href={csv} download>Download all {data.all.count} prices (CSV)</a></p>
          </section>

          <section id="next">
            <h2>What comes next</h2>
            <p>The rise is slowing. On December 29, <Src href={S.trendforce}>TrendForce</Src> forecast that contract prices for standard memory chips will go up another 3% to 8% in the first quarter of 2027, with only a marginal rise for PC memory. It expects the chips used in solid-state drives to fall 3% to 8%. Those are prices between chip makers and big buyers, not shop prices.</p>
            <p>In the United States, <Src href={S.bls}>official figures</Src> (Consumer Price Index, November 2026) put computers and related devices 10.5% higher in November 2026 than a year earlier, but 2.5% lower than in October.</p>
            <p>For all of 2027, IDC still expects average PC prices worldwide to be 15.7% higher than in 2026.</p>
          </section>

          <section id="method">
            <h2>How we did this, and what we don&apos;t know</h2>
            <ul>
              <li>“Middle price” means the median: half cost more, half cost less.</li>
              <li>Our prices are what we ask, not an average of what was sold. New laptops are left out of our table.</li>
              <li>We didn&apos;t find an official Canadian price index for used laptops, so we can&apos;t tell you how much used prices rose across the country.</li>
              <li>May 2026 is the latest month for which we found Statistics Canada&apos;s computer price figure in its published reports. Newer monthly data may be in its tables.</li>
              <li>We sell used laptops, so we have an interest in this subject. That&apos;s why every outside number links to its source.</li>
            </ul>
          </section>

          <section id="press" className="gd-tip pr-press">
            <h2>Writing about this?</h2>
            <p>You&apos;re welcome to use these figures with credit to Toronto Gadgets and a link to this page. For the outside numbers, please credit the original source. Questions, or want to see how a used laptop gets checked? Email <a href="mailto:info@torontogadgets.com?subject=Used%20laptop%20price%20report">info@torontogadgets.com</a> or call <a href="tel:+14372376895">(437) 237-6895</a>.</p>
          </section>
        </div>
        <p className="pr-acts"><Link className="mbtn" href="/used">See used laptops →</Link><Link className="mbtn o" href="/blog/tested-and-used-grades-explained">How we grade them</Link></p>
      </article>
    </div>
  );
}
