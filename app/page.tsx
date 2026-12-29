import Link from "next/link";
import Image from "next/image";
import "./shop/shop.css";
import "./shop/tools.css";
import "./repairs/repairs.css";
import "./magazine.css";
import "./home/home.css";
import Guess from "./home/Guess";
import Seen from "./home/Seen";
import { Picks, Star } from "./home/Picks";
import CompareTray from "./compare/CompareTray";
import TrustBar from "./components/TrustBar";
import RepairArt from "./repairs/RepairArt";
import ReviewBand from "./components/ReviewBand";
import { DEPARTMENTS } from "./lib/shop";
// @ts-ignore plain JS module shared with the scripts
import { torontoDay } from "../shop/daily.mjs";
const DEPT_CUT: Record<string, string> = { computers: "/tg-float/TG-025.webp", audio: "/tg-cut/head2.webp", phones: "/tg-cut/fitbit.webp", accessories: "/tg-cut/charge.webp" };
const faqs = [
  [
    "Where can I buy a used laptop in Toronto?",
    "Right here. Pick one in our online shop, then collect it for free in East York by appointment, or we ship it anywhere in Canada. We test every used laptop by hand, tell you its real condition, and give you a 15-day warranty.",
  ],
  [
    "Where does your shop stock come from?",
    "From auctions, retailers and liquidation channels. We check and test every item ourselves before we sell it to you, and we tell you its real condition. We’re an independent reseller, not affiliated with the brands we sell.",
  ],
  [
    "Do you repair phones, laptops and Macs?",
    "Yes. We repair cellphones, laptops, MacBooks, iMacs and home and business desktops, and we do memory (RAM) and storage (SSD) upgrades and data recovery. Send us a picture and the model, and we give you a price before any work starts.",
  ],
  [
    "I can’t find what I want. Can you help?",
    "Yes, please ask us. Tell us the model, or just what you need it for, and we’ll look for it and suggest options.",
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
        <div>
          <h1>Used laptops and new tech in Toronto.</h1>
          <p>We’re an online tech store in Toronto. Tell us what you need and we’ll help you find it. Pick it up here, or we’ll mail it to you.</p>
          <div className="acts"><Link className="tg-btn" href="/shop">Shop now</Link></div>
        </div>
        <Star builtOn={torontoDay()} />
      </section>
      <nav className="shell hm-depts" aria-label="Shop departments">
        {DEPARTMENTS.map((d) => <Link key={d.key} href={`/shop?dept=${d.key}`}><Image src={DEPT_CUT[d.key]} alt="" width={240} height={240} sizes="130px" /><b>{d.label}</b></Link>)}
      </nav>
      <Seen />
      <section className="shell home-sec">
        <div className="gtop"><h2>Laptops in stock now</h2><Link className="tlink" href="/used">See all used laptops</Link></div>
        <Picks />
      </section>
      <div className="shell hm-trust"><TrustBar /></div>
      <section className="shell home-sec hm-hard" aria-labelledby="hard-h">
        <div><h2 id="hard-h">We do <em>the hard part.</em></h2><p>Buying used is hard when you don’t know what to check. So we do the homework for you, and you just pick the one you like.</p></div>
        <ol>
          <li><h3>We go looking</h3><p>We search for good devices and bring in the best we can find.</p></li>
          <li><h3>We check it ourselves</h3><p>Screen, keyboard, battery, ports and Wi-Fi, by hand.</p></li>
          <li><h3>We tell you the truth</h3><p>Real condition, real specs, and any marks. Ask and we’ll send photos of the exact one.</p></li>
          <li><h3>We stand behind it</h3><p>15-day warranty on everything we sell, because we know our products.</p></li>
        </ol>
      </section>
      <Guess />
      <section className="shell home-sec hm-two">
        <Link href="/repairs#quote"><span className="art" aria-hidden="true"><RepairArt name="phones" /></span><h2>Need a phone or laptop repair?</h2><p>Send a picture. Get a price before any work starts.</p><b className="tg-btn">Get a repair price</b></Link>
        <Link href="/contact#business"><span className="art"><Image src="/tg-float/TG-018.webp" alt="" width={640} height={520} sizes="320px" /></span><h2>Buying for a business?</h2><p>Tell us what you need. We send you a quote.</p><b className="tg-btn">Get a business quote</b></Link>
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
