import type { Metadata } from "next";
import Link from "next/link";
import { money, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the tests
import { JOBS, powerList } from "../../shop/work-laptops.mjs";
import WorkPicks from "./WorkPicks";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "../models/models.css";
import "../software/software.css";
import "./power.css";

const SITE = "https://torontogadgets.com";
const PAGE = `${SITE}/powerful-laptops`;
const list = powerList(shopItems) as typeof shopItems;
const low = list.length ? Math.min(...list.map((i) => i.price)) : 0;
const DESC = `Powerful laptops picked by the work you do: CAD, video, 3D, photo, coding and data.${low ? ` From ${money(low)}` : ""}, used and new, tested in Toronto. 15-day warranty. Shipped across Canada.`;

export const metadata: Metadata = {
  title: { absolute: "Powerful Laptops for CAD, Video, 3D & Data | Toronto Gadgets" },
  description: DESC,
  alternates: { canonical: PAGE },
};

const FAQ: [string, string][] = [
  ["What makes a laptop powerful?", "Mostly three things: the processor, the memory and the graphics card. CAD, video and 3D lean on the graphics card. Coding, data and having a lot open lean on memory. That's why we sort them by the work you do."],
  ["Is 16 GB or 32 GB better for me?", "16 GB is a good start for photo work, HD video and smaller CAD drawings. Go for 32 GB for 4K video, bigger 3D models and large data files."],
  ["What is a mobile workstation?", "It's a laptop built for heavy work, like Lenovo's ThinkPad P series, Dell Precision and HP ZBook. Most of them have a professional graphics card inside."],
  ["Are they used or new?", "Both. Most are used, tested and graded, and some are new or open box. The condition is on each laptop's own page."],
  ["Some say \"Ask us\" for graphics. Why?", "The listing doesn't name the exact card, and we won't guess. Ask us and we'll look at the laptop itself."],
  ["Can you ship it to me?", "Yes, anywhere in Canada with Canada Post, and you get a tracking number. Pickup in East York is free, by appointment."],
];

export default function PowerfulLaptops() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: "Powerful laptops, picked by the work you do", description: DESC, url: PAGE, inLanguage: "en-CA", publisher: { "@id": `${SITE}/#organization` },
      mainEntity: { "@type": "ItemList", numberOfItems: list.length, itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/shop/${p.slug}`, name: p.name })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Powerful laptops", item: PAGE }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used mg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop?dept=computers">Computers</Link></nav>
        <h1>Powerful laptops, picked by the work you do</h1>
        <p className="gd-dek">Tell us the work, and we&apos;ll show you the laptop. We checked each one against what the software makers ask for, so you don&apos;t have to.</p>
        <div className="us-links">
          {(JOBS as { key: string; title: string }[]).map((j) => <a key={j.key} href={`#${j.key}`}>{j.title}</a>)}
          <Link href="/private-ai-laptops">Private AI, without internet</Link>
          <a href="#all">See them all</a>
        </div>
      </header>

      <WorkPicks />

      <section className="shell us-more">
        <div className="kick"><span>Not sure which one?</span></div>
        <p>Tell us the program you use and how big your projects get. We&apos;ll tell you honestly which one fits, even if it&apos;s the cheaper one.</p>
        <p className="us-help"><Link className="tg-btn" href="/contact">Ask us</Link><Link className="tg-btn ghost" href="/quote">Get a quote for work</Link><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p className="mag-note">We compare listings with each maker&apos;s published list. We haven&apos;t run every program on every laptop, and programs aren&apos;t included. Toronto Gadgets is an independent reseller, not affiliated with the brands on this page.</p>
      </section>
    </div>
  );
}
