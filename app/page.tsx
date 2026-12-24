import Link from "next/link";
import Image from "next/image";
import catalog from "./data/catalog.json";
import "./shop/shop.css";
import "./shop/tools.css";
import "./repairs/repairs.css";
import "./magazine.css";
import "./home/home.css";
import Need from "./home/Need";
import Guess from "./home/Guess";
import ThisOrThat from "./home/ThisOrThat";
import Seen from "./home/Seen";
import Tile from "./home/Tile";
import CompareTray from "./compare/CompareTray";
import TrustBar from "./components/TrustBar";
import RepairArt from "./repairs/RepairArt";
import ReviewBand from "./components/ReviewBand";
import Icon from "./components/Icon";
import { DEPARTMENTS, shopItems } from "./lib/shop";
const DEPT_CUT: Record<string, string> = { computers: "lat", audio: "head2", phones: "fitbit", accessories: "charge" };
/** Shown under "I'm just looking": the first four of these still in stock. */
const LOOKING = ["TG-064", "TG-105", "TG-070", "TG-087", "TG-063", "TG-028", "TG-076", "TG-039"];
const TESTS = ["Powers on and boots", "Screen and touch", "Keyboard and trackpad", "Battery health", "Ports and charging", "Wi-Fi and Bluetooth", "Speakers and mic", "Cleaned and reset"];
const HELP: [string, string, string][] = [
  ["/find", "Find your laptop in three taps", "School, office, design or travel"],
  ["/compare", "Compare two or three", "Side by side, in plain words"],
  ["/blog/thinkpad-t14-vs-x13", "ThinkPad T14 or X13?", "Buying guide"],
  ["/blog/buy-used-business-laptop-toronto", "How to buy a used business laptop", "Buying guide"],
  ["/models", "Look up a model", "Model guides"],
];
const faqs = [
  [
    "Where does your shop stock come from?",
    "Our stock comes from a range of auctions, retailers and liquidation channels. Every item is checked and tested by us before it goes on sale, and used items are labelled by condition. Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.",
  ],
  [
    "Do you repair phones, laptops and Macs?",
    "Yes. We repair cellphones, laptops, MacBooks, iMacs and home and business desktops, and we do memory (RAM) and storage (SSD) upgrades and data recovery. Send us a picture and the model, and we give you a price before any work starts.",
  ],
  [
    "Can I request an item that is not listed?",
    "Yes. Enter your own model, part number or product link in the quote form. You can also describe your requirements and ask us to suggest options.",
  ],
  [
    "Can I request several different items?",
    "Yes. Add laptops, servers, accessories or other items to the same request. Include quantities and specifications for each item.",
  ],
  [
    "What brands do you source?",
    "Our sourcing categories include Dell, HPE, HP, Lenovo, Cisco, Apple, Samsung, Aruba, Juniper, Ubiquiti, Fortinet, Supermicro and other business technology brands. Availability is checked for each request through reputable supplier and distributor networks.",
  ],
  [
    "Are the listed models in stock?",
    "The models on our technology pages are examples for your sourcing request. Exact specifications, availability, pricing, delivery and manufacturer warranty where applicable are confirmed in the quote. Devices in stock now, with fixed prices, are in our online shop.",
  ],
  [
    "Where are you based, and where can I request delivery?",
    "Toronto Gadgets is based in Toronto, Ontario, Canada and operates under East Yorker Corp. Tell us your delivery requirements in Canada, the United States or the GCC so we can confirm options for your request.",
  ],
  [
    "How do I get a quote?",
    "Use our quote form or contact us by phone, email or WhatsApp. Share the items, quantities, specifications and destination. We review your requirements and follow up; submitting a request does not place an order.",
  ],
];
export default function Home() {
  const looking = LOOKING.map((sku) => shopItems.find((p) => p.sku === sku && p.stock > 0)).filter((p) => !!p).slice(0, 4);
  return (
    <div className="mag hm">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            })),
          }),
        }}
      />
      <section className="shell hm-hero">
        <h1>Tested laptops and tech in Toronto</h1>
        <Need />
      </section>
      <div className="shell hm-trust"><TrustBar /></div>
      <Seen />
      <Guess />
      <section className="shell home-sec" id="departments">
        <div className="gtop"><h2>I’m just <em>looking.</em></h2><Link className="tlink" href="/shop">Shop everything</Link></div>
        <nav className="hm-depts" aria-label="Shop departments">
          {DEPARTMENTS.map((d) => <Link key={d.key} href={`/shop?dept=${d.key}`}><Image src={`/tg-cut/${DEPT_CUT[d.key]}.webp`} alt="" width={240} height={240} sizes="110px" /><b>{d.label}</b></Link>)}
        </nav>
        <div className="need-row">{looking.map((p) => <Tile key={p!.id} p={p!} />)}</div>
      </section>
      <ThisOrThat />
      <section className="needs dark" id="repairs"><div className="shell">
        <div><h2>I need this <em>fixed.</em></h2><p>Phones, laptops, Macs and desktops, plus memory upgrades and data recovery. Send a picture and get a price before any work starts.</p>
          <div className="acts"><Link className="tg-btn light" href="/repairs#quote">Send a picture</Link><Link className="tg-btn line" href="/repair-or-replace">Repair or replace?</Link></div></div>
        <div className="rp-pair" aria-hidden="true"><span className="l"><RepairArt name="apple" /></span><span className="p"><RepairArt name="phones" /></span></div>
      </div></section>
      <section className="needs card" id="business"><div className="shell">
        <div><h2>I need it <em>for my team.</em></h2><p>Laptops in bulk, workstations, servers and networking. Tell us the models or just the job, and we send a quote.</p>
          <div className="acts"><Link className="tg-btn" href="/contact#business">Get a business quote</Link></div>
          <ul className="cats">{catalog.map((c) => <li key={c.slug}><Link href={`/${c.slug}`}>{c.title}</Link></li>)}</ul></div>
        <Image className="pic" src="/tg-float/TG-018.webp" alt="" width={640} height={520} sizes="(max-width:900px) 80vw, 480px" />
      </div></section>
      <section className="needs" id="find-it"><div className="shell">
        <div><h2>I need something <em>you don’t have.</em></h2><p>Pick the processor, memory, year and budget. We look for it and write back to you.</p>
          <div className="acts"><Link className="tg-btn" href="/request">Ask us to find it</Link></div></div>
        <Image className="pic" src="/tg-float/TG-009.webp" alt="" width={640} height={520} sizes="(max-width:900px) 80vw, 480px" />
      </div></section>
      <section className="needs dark" id="how-we-test"><div className="shell">
        <div><h2>I need to <em>trust it</em> first.</h2><p>We power on and test every device before it’s listed. Used items get an honest grade: Excellent, Good or Fair. If it fails a test, it never reaches the shop.</p>
          <div className="acts"><Link className="tg-btn light" href="/blog/tested-and-used-grades-explained">How we grade</Link><Link className="tg-btn line" href="/returns">Warranty</Link></div></div>
        <ul className="ticks">{TESTS.map((t) => <li key={t}><Icon name="check" size={18} />{t}</li>)}</ul>
      </div></section>
      <section className="shell home-sec">
        <div className="gtop"><h2>I need help <em>choosing.</em></h2><Link className="tlink" href="/blog">All guides</Link></div>
        <ul className="hm-help">{HELP.map(([href, t, n]) => <li key={href}><Link href={href}><b>{t}</b><span>{n}</span></Link></li>)}</ul>
      </section>
      <ReviewBand />
      <section className="shell faq-section">
        <h2>Common questions.</h2>
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <CompareTray />
    </div>
  );
}
