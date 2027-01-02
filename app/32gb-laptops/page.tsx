import type { Metadata } from "next";
import Link from "next/link";
import CompareTray from "../compare/CompareTray";
import { money, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the tests
import { memoryLaptops } from "../../shop/memory.mjs";
import BigMemory from "./BigMemory";
import "../shop/shop.css";
import "../shop/tools.css";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "./memory.css";

const URL = "https://torontogadgets.com/32gb-laptops";
const list = memoryLaptops(shopItems) as typeof shopItems;
const from = list.length ? ` from ${money(list[0].price)}` : "";

export const metadata: Metadata = {
  title: { absolute: `32GB RAM laptops in Toronto${from} | Toronto Gadgets` },
  description: `Laptops with 32GB RAM or more, in stock in Toronto${from}. ThinkPad, Dell, HP and Surface, checked by hand. 15-day warranty. Free pickup or tracked shipping across Canada.`,
  alternates: { canonical: URL },
};

const faq: [string, string][] = [
  ["Do I need 32GB of memory?", "For school, email, video calls and movies, 16GB is usually plenty, and we have those for less. Go for 32GB if you keep a lot open at once, edit photos or video, work in CAD or 3D, run virtual machines, or want to keep the laptop for many years."],
  ["Is it better to add memory to my laptop or get another one?", "If your laptop is fast enough and has a memory slot, adding memory often costs less. If the memory is built in, or the laptop is already slow in other ways, a laptop that comes with 32GB can make more sense. Send us your model and we'll tell you honestly which one fits."],
  ["What's the difference between DDR4 and DDR5?", "DDR5 is the newer and faster type. DDR4 is a little older and still works well for everyday and office work. They don't fit in each other's slots, so your laptop decides which one you can use. Our ThinkPad T14 Gen 2 laptops use DDR4."],
  ["Are these laptops new or used?", "Most are used, tested by hand and graded, and some are new or open box. Each one shows its condition next to the price."],
  ["Can I see the laptop first?", "Yes. Text us at (437) 237-6895 and we'll send real photos of the exact laptop, or check it in person when you pick it up in East York."],
  ["Do you ship outside Toronto?", "Yes, anywhere in Canada with Canada Post, and you get a tracking number. Pickup in East York is free."],
];

export default function BigMemoryPage() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: "Laptops with 32GB RAM or more in Toronto", url: URL, inLanguage: "en-CA",
      mainEntity: { "@type": "ItemList", numberOfItems: list.length, itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `https://torontogadgets.com/shop/${p.slug}`, name: p.name })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://torontogadgets.com/" },
      { "@type": "ListItem", position: 2, name: "Used laptops in Toronto", item: "https://torontogadgets.com/used" },
      { "@type": "ListItem", position: 3, name: "Laptops with 32GB RAM", item: URL }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used bm">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/used">Used laptops</Link></nav>
        <h1>Laptops with 32GB RAM in Toronto</h1>
        <p className="gd-dek">New memory has become expensive. These laptops already have 32GB or more inside, so there&apos;s nothing to add. We check every one before you get it.</p>
        <p className="us-help"><a className="tg-btn" href="#shop">See the laptops</a><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </header>
      <BigMemory />
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p className="us-help">Want more memory in the laptop you have? <Link href="/models" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>See how much yours can take →</Link></p>
        <p className="mag-note">Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.</p>
      </section>
      <CompareTray />
    </div>
  );
}
