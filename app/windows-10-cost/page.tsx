import { existsSync } from "node:fs";
import type { Metadata } from "next";
import Link from "next/link";
import Calculator from "./Calculator";
// @ts-ignore plain JS module shared with the tests
import { ESU_YEARS, PRICES_CHECKED } from "../../shop/win10.mjs";
import "../magazine.css";
import "../blog/guides.css";
import "./w10.css";

const SITE = "https://torontogadgets.com";
const URL_ = `${SITE}/windows-10-cost`;
const TITLE = "Windows 10 ESU cost calculator for Canadian offices | Toronto Gadgets";
const DESC = "How many Windows 10 PCs does your office have? See what Microsoft charges for security updates to 2027 or 2028, next to the price of replacing them with Windows 11 laptops.";
export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL_ },
  openGraph: { title: TITLE, description: DESC, url: URL_ },
};

const ESU = "https://learn.microsoft.com/en-us/windows/whats-new/extended-security-updates";
const LIFECYCLE = "https://learn.microsoft.com/en-us/lifecycle/faq/extended-security-updates";
const CONSUMER = "https://www.microsoft.com/en-us/windows/extended-security-updates";
const SCHOOLS = "https://www.microsoft.com/en-us/education/blog/2024/04/windows-10-end-of-support-updates-for-education/";

const FAQ: [string, string][] = [
  ["Can some of our PCs move to Windows 11 for free?", "Quite possibly, so check that first. Most computers with an Intel 8th gen or AMD Ryzen 2000 processor or newer can. Run Microsoft's free PC Health Check app on each one, and only count the PCs that can't."],
  ["How much does Microsoft charge a business for Windows 10 updates?", "US$61 per PC for the first year, and the price doubles each year for up to three years. That makes US$122 for year two and US$244 for year three."],
  ["We skipped year one. Can we pay for year two only?", "No. Microsoft says the years add up, so an office that starts in year two pays for year one too. That is US$183 per PC to be covered until October 12, 2027."],
  ["Is there a smallest order?", "No, Microsoft sells it from one licence. It is sold by the full year through volume licensing."],
  ["Can our office use the free updates offered to home users?", "No. Microsoft says the home program can't be used in commercial scenarios."],
  ["We're a school. Is it the same price?", "No, it's far lower. Microsoft listed US$1, US$2 and US$4 per licence for the three years for education customers in 2024. At that price, paying for the updates can make good sense while you plan."],
  ["What happens if we do nothing?", "The computers keep working, but Microsoft's free security fixes for Windows 10 ended on October 14, 2025. New security holes stay open, which is a real worry for an office that handles customer information."],
];

export default function Windows10CostPage() {
  const hasQuotePage = existsSync("app/quote/page.tsx"); // read once, at build time
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "WebApplication", name: "Windows 10 cost checker for offices", url: URL_, applicationCategory: "BusinessApplication",
      operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" }, provider: { "@id": `${SITE}/#localbusiness` } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd w10-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/contact#business">Business</Link></nav>
          <h1>Still on Windows 10 at work?</h1>
          <p className="gd-dek">See what it costs to keep paying Microsoft for updates, and what it costs to replace the computers. Then pick what suits you.</p>
        </div>
      </header>
      <section className="shell"><Calculator hasQuotePage={hasQuotePage} /></section>
      <section className="shell gd-prose w10-prices" id="prices">
        <h2>What Microsoft charges</h2>
        <div className="gd-table"><table>
          <thead><tr><th scope="col">Year</th><th scope="col">Covers you until</th><th scope="col">Price per PC</th></tr></thead>
          <tbody>{(ESU_YEARS as { year: number; usd: number; ends: string }[]).map((y) => <tr key={y.year}><th scope="row">Year {y.year}</th><td>{y.ends}</td><td>US${y.usd}</td></tr>)}</tbody>
        </table></div>
        <p>The years add up: to start now, you pay for year one as well. Microsoft states the US$61 first-year price and that it doubles each year; years two and three are that sum.</p>
        <p className="w10-src">From Microsoft, checked {PRICES_CHECKED}: <a href={ESU}>prices and rules</a>, <a href={LIFECYCLE}>end dates</a>, <a href={CONSUMER}>home user program</a>, <a href={SCHOOLS}>school prices</a>.</p>
      </section>
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Common questions</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="shell">
        <p className="mag-note">Not sure which of your PCs can stay? Call or text <a href="tel:+14372376895">(437) 237-6895</a> and we&apos;ll go through the list with you. <Link href="/blog/will-a-used-laptop-run-windows-11">How to check for Windows 11</Link> · <Link href="/sell-laptops-toronto">Sell us the old ones</Link></p>
      </section>
    </div>
  );
}
