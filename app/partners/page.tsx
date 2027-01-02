import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PartnerForm from "./PartnerForm";
// @ts-ignore plain JS module shared with the Worker
import { REF_DAYS } from "../../shop/refs.mjs";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";
import "../contact/contact.css";
import "./partners.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/partners`;
export const metadata: Metadata = {
  title: { absolute: "Partner Links for IT Helpers, Repairers & Tutors | Toronto Gadgets" },
  description: "Help people with their computers in Toronto or anywhere in Canada? Get your own link to our shop. When someone you send buys, we know it came from you.",
  alternates: { canonical: url },
};
const FAQ: [string, string][] = [
  ["Does it cost my customer more?", "No. They pay the same price as everyone else, with the same 15-day warranty."],
  ["How do I get paid?", "Only when someone you sent buys. Ask us about our partner program and we’ll go through how it works before you start."],
  ["How long does my link count?", `If someone opens your link and buys within ${REF_DAYS} days on the same phone or computer, it counts as yours. If they open another partner’s link after yours, the last one counts.`],
  ["Can I link to one laptop?", "Yes. Your link works on any page of our shop, so you can send the exact laptop you picked for them."],
  ["What if they return it?", "If the whole order is refunded, it doesn’t count."],
  ["What will you tell me about the people I send?", "How many sales came from your link. We don’t tell you who bought or what they bought, to respect their privacy."],
  ["Should I tell people it’s a partner link?", "Yes, please. Something like “I get a thank-you if you buy through this link” is enough."],
];
const jsonLd = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Partner links", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function PartnersPage() {
  return (
    <div className="mag gd ct rp pt">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Partner links</span></nav>
          <h1>People ask you which laptop. <em className="it">Send them to us.</em></h1>
          <p className="gd-dek">For IT helpers, repair people and tutors. You get your own link to our shop, and when someone you send buys, we know it came from you.</p>
          <div className="acts"><a className="mbtn" href="#ask">Ask for your link</a></div>
        </div>
        <div className="ct-art" aria-hidden="true">
          <span className="o lap"><Image src="/repairs/laptop.webp" width={720} height={466} alt="" priority sizes="(max-width:600px) 240px, 340px" /></span>
          <span className="o hd"><Image src="/tg-cut/tablet.webp" width={300} height={400} alt="" sizes="160px" /></span>
          <span className="say q">Which laptop should I get?</span>
          <span className="say a">Try this one. Here’s my link.</span>
        </div>
      </header>
      <section className="shell rp-steps" aria-labelledby="pt-how">
        <h2 id="pt-how" className="sr-only">How it works</h2>
        <ol>
          <li><h3>Ask for your link</h3><p>Tell us who you are. We write back with a link that has your name in it.</p></li>
          <li><h3>Share it</h3><p>Send it to someone who needs a laptop, or put it on your website.</p></li>
          <li><h3>We do the rest</h3><p>We test every device, answer their questions, and ship across Canada or hand it over in East York.</p></li>
          <li><h3>Your sales are counted</h3><p>Each order from your link is marked as yours. You’re paid only when someone buys.</p></li>
        </ol>
      </section>
      <section className="shell" id="ask" aria-label="Ask for your link"><PartnerForm /></section>
      <section className="shell gd-faq" aria-labelledby="pt-faq">
        <h2 id="pt-faq">Good to know</h2>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </div>
  );
}
