import type { Metadata } from "next";
import Link from "next/link";
import Checker from "./Checker";
import "../magazine.css";
import "../blog/guides.css";
import "./rr.css";

const SITE = "https://torontogadgets.com";
export const metadata: Metadata = {
  title: { absolute: "Repair or replace? Free honest checker for laptops, Macs and phones | Toronto Gadgets" },
  description: "Three questions, then an honest answer: is your laptop, MacBook, desktop, phone or tablet worth repairing? From Toronto Gadgets in East York, serving Toronto, the GTA and Canada.",
  alternates: { canonical: `${SITE}/repair-or-replace` },
};

const FAQ: [string, string][] = [
  ["Is it worth repairing a slow laptop?", "Usually, if it's under about 6 years old. Slowness is very often an old hard drive or too little RAM, and an SSD plus more memory costs much less than a new laptop. Over 6 years, check that it can run Windows 11 first."],
  ["Is it worth replacing a laptop battery?", "Usually yes. The battery wears out long before the rest of the laptop, and replacing it is one of the best-value repairs."],
  ["Should I repair a cracked laptop screen?", "If the laptop is newer, yes. On a laptop over about 6 years old, a new screen can be a large part of its value, so get a quote and compare it with a tested replacement."],
  ["My computer can't get Windows 11. Should I replace it?", "Windows 10 stopped getting security updates in October 2025. If the processor is too old for Windows 11, no repair changes that, so replacing is usually better. Many computers from 2018 onward only need a setting changed."],
  ["What should I do after a liquid spill?", "Turn it off, don't charge it and don't try to switch it on. Then get it looked at quickly; liquid damage gets worse with time and power."],
  ["How do I get a price from Toronto Gadgets?", "Send a picture of the problem and the model label from any repair page, or call or text (437) 237-6895. You get a price before any work starts. Drop-off is in East York, Toronto."],
];

export default function RepairOrReplacePage() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "WebApplication", name: "Repair or replace? checker", url: `${SITE}/repair-or-replace`, applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" }, provider: { "@id": `${SITE}/#localbusiness` } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd rr-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
          <h1>Repair or replace?</h1>
          <p className="gd-dek">Answer three questions and get an honest answer, free. Sometimes a repair is the smart move, sometimes it isn&apos;t, and we&apos;ll tell you which.</p>
        </div>
        <div />
      </header>
      <section className="shell"><Checker /></section>
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Common questions</span><span>{FAQ.length}</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="shell us-more">
        <p className="mag-note">Toronto Gadgets repairs and upgrades phones, laptops, Macs and desktops in East York, Toronto, for customers across Toronto and the GTA. Independent shop, not authorized by Apple or other brands. <Link href="/models">Model guides</Link> · <Link href="/repairs">All repairs</Link></p>
      </section>
    </div>
  );
}
