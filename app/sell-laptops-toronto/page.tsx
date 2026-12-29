import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Icon from "../components/Icon";
import SellForm from "./SellForm";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";
import "../contact/contact.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/sell-laptops-toronto`;
const WHATSAPP = `https://api.whatsapp.com/send?phone=14372376895&text=${encodeURIComponent("Hi Toronto Gadgets, our office has laptops to sell. ")}`;
const title = "Sell Your Old Office Laptops in Toronto | Toronto Gadgets";
const description = "Office changing laptops? We buy used business laptops from companies in Toronto and the GTA. Send the models and how many, and we'll make you an offer.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "We buy your old office laptops", description, images: [{ url: `${SITE}/opengraph-image`, width: 1200, height: 630, alt: "Toronto Gadgets" }] },
};

const STEPS: [string, string][] = [
  ["Send your list", "The models, how many, and what works. Pictures help."],
  ["We make you an offer", "We look at the models and their condition, and ask if anything is unclear."],
  ["You decide", "If the price suits you, we agree on the handover and the payment together. If not, that's fine."],
];

const FAQ: [string, string][] = [
  ["Which laptops do you buy?", "Business models like Lenovo ThinkPad, Dell Latitude and Precision, HP EliteBook and ZBook, Microsoft Surface and MacBook. Have something else, like desktops or monitors? Add it to your list and we'll tell you."],
  ["How many do we need to have?", "A few is fine, and so is a whole office. Tell us the number so we can plan for it."],
  ["Do you take broken ones?", "Tell us what's wrong with each one and we'll say if we can use it."],
  ["What do you do with them?", "We test them, upgrade what we can, like the SSD, the memory or the graphics card, and sell them in our shop. So your old laptops get used again."],
  ["What about the files on them?", "Copy what you need and erase the laptops before you hand them over. Please sign out of accounts and remove any company locks too, because a locked laptop can't be used again. If your company keeps its drives, take them out and tell us, and we'll price the laptops without them."],
  ["How much will we get?", "It depends on the model, the age and the condition, so we don't put a number here. Send your list and we'll give you one."],
  ["Can I sell or trade in my own laptop?", "This page is for companies and offices, and we don't do trade-ins. If your own laptop is slow or broken, we can look at a repair or an upgrade instead."],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Sell office laptops", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function SellLaptopsPage() {
  return (
    <div className="mag gd ct rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Sell office laptops</span></nav>
          <h1>We buy your old <em className="it">office laptops.</em></h1>
          <p className="gd-dek">New laptops coming in? Don&apos;t leave the old ones in a cupboard. Tell us what you have and we&apos;ll make you an offer.</p>
          <div className="acts">
            <a className="mbtn" href="#list">Send your list</a>
            <a className="mbtn o" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Send pictures on WhatsApp</a>
          </div>
        </div>
        <div className="ct-art" aria-hidden="true">
          <span className="o lap"><Image src="/tg-cut/lat.webp" width={720} height={500} alt="" priority sizes="(max-width:600px) 240px, 340px" /></span>
          <span className="o hd"><Image src="/tg-cut/p53.webp" width={400} height={300} alt="" sizes="160px" /></span>
          <span className="say q">We have 15 old ThinkPads.</span>
          <span className="say a">Great. Which models?</span>
        </div>
      </header>

      <section className="shell ct-main" id="list" aria-label="Send us your list">
        <SellForm whatsapp={WHATSAPP} />
        <div>
          <ul className="ct-ways">
            <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={24} /><span><b>WhatsApp</b><small>Send pictures or your list</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><a href="tel:+14372376895"><Icon name="phone" size={24} /><span><b>(437) 237-6895</b><small>Call or text</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><a href="mailto:info@torontogadgets.com?subject=Office%20laptops%20to%20sell"><Icon name="mail" size={24} /><span><b>info@torontogadgets.com</b><small>Attach a spreadsheet if you have one</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><div className="row"><Icon name="pin" size={24} /><span><b>East York, Toronto</b><small>For offices in Toronto and the GTA</small></span></div></li>
          </ul>
        </div>
      </section>

      <section className="shell rp-steps" aria-labelledby="sl-how">
        <h2 id="sl-how" className="sr-only">How it works</h2>
        <ol style={{ gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>
          {STEPS.map(([h, t]) => <li key={h}><h3>{h}</h3><p>{t}</p></li>)}
        </ol>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Good to know</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="shell ct-doors" aria-label="More for your office">
        <Link href="/contact#business">
          <span><h2>Need new ones too?</h2><p>Send your list. We come back with prices and availability.</p><b>Get a business quote →</b></span>
          <span className="art" aria-hidden="true"><Image src="/tg-cut/hub.webp" width={300} height={300} alt="" sizes="150px" /></span>
        </Link>
        <Link className="biz" href="/repairs/ssd-ram-upgrade-toronto">
          <span><h2>Or keep them longer?</h2><p>More memory or a bigger SSD can be enough.</p><b>See upgrades →</b></span>
          <span className="art" aria-hidden="true"><Image src="/tg-cut/drive.webp" width={300} height={300} alt="" sizes="150px" /></span>
        </Link>
      </section>
    </div>
  );
}
