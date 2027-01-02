import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "../shop/ProductCard";
import CompareTray from "../compare/CompareTray";
import { groupByModel, isTested, money, productHref, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the build scripts and the worker
import { FAMILIES, familyHeading, familyItems } from "../../shop/families.mjs";
// @ts-ignore plain JS module shared with the tests
import { isComputer } from "../../shop/specs.mjs";
import "../shop/shop.css";
import "../shop/tools.css";
import "../magazine.css";
import "../blog/guides.css";
import "./used.css";

const URL = "https://torontogadgets.com/used";
const used = shopItems.filter((i) => isComputer(i) && isTested(i.condition) && i.category !== "Desktops");
const here = used.filter((i) => i.stock > 0).sort((a, b) => a.price - b.price);
const gone = used.filter((i) => !i.stock).sort((a, b) => a.price - b.price);
const low = here.length ? money(here[0].price) : "";

export const metadata: Metadata = {
  title: { absolute: `Used laptops in Toronto${low ? ` from ${low}` : ""} | Toronto Gadgets` },
  description: `Looking for a used laptop in Toronto? See what we have today${low ? `, from ${low}` : ""}. Dell, HP, Lenovo ThinkPad and Surface, tested by hand. 15-day warranty.`,
  alternates: { canonical: URL },
};

const faq: [string, string][] = [
  ["Which used laptop should I get?", "Tell us what you'll use it for and what you'd like to spend, and we'll point you to one that fits. For school, email and video calls, one of our lower-priced laptops is usually plenty. If you do design, video or engineering work, look at the workstations."],
  ["How do I know it works?", "We test every laptop by hand before we list it: screen, keyboard, battery, ports, Wi-Fi and camera. Then we grade it, so you know its real condition before you pay."],
  ["Can I see it before I buy?", "Yes. Text us at (437) 237-6895 and we'll send you real photos of the exact laptop. You can also check it in person when you pick it up in East York."],
  ["What if something goes wrong?", "You have our 15-day warranty. If your laptop has a major defect, tell us within 15 days and we'll repair it, replace it or refund you."],
  ["Are used laptops worth buying?", "Often, yes. A business laptop that's a few years old is built to last, and its battery, memory and storage can often be changed. Check three things: the battery health, how much memory it has, and what warranty you get. Ask us, and we'll tell you all three before you pay."],
  ["Where can I buy a used laptop in Toronto?", "Right here. Pick one on this page, then collect it for free in East York by appointment or we ship it to you. Wherever you buy, ask to see the exact laptop working, and ask what happens if it stops working next week."],
  ["I'm not in Toronto. Can you send it to me?", "Yes. We ship anywhere in Canada with Canada Post, and you get a tracking number by email."],
];

// What people have to spend, lowest first. Only bands with something in stock are shown.
const BUDGETS: [string, string, number, number][] = [
  ["Used laptops under $600", "For school, email, video calls and everyday work.", 0, 60000],
  ["$600 to $800", "Faster or newer, for a full work day with lots open.", 60000, 80000],
  ["$800 to $1,200", "Newer laptops and 2-in-1s with room to grow.", 80000, 120000],
  ["$1,200 and up", "Our newest laptops, and workstations for design and video.", 120000, Infinity],
];
const budgets = BUDGETS.map(([title, text, from, to]) => {
  const models = new Map<string, (typeof here)[number]>();
  for (const i of here) if (i.price >= from && i.price < to && !models.has(i.name)) models.set(i.name, i);
  return { title, text, models: [...models.values()].slice(0, 6) };
}).filter((b) => b.models.length);

type Family = { slug: string; name: string; plural?: string; intro: string };
export default function UsedIndex() {
  const cards = (FAMILIES as Family[]).map((f) => {
    const list = familyItems(f, shopItems) as typeof shopItems;
    return { f, count: list.length, low: list.length ? Math.min(...list.map((i) => i.price)) : 0 };
  });
  const groups = groupByModel(here).sort((a, b) => a.items[0].price - b.items[0].price).slice(0, 12);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: "Used laptops in Toronto", url: URL, inLanguage: "en-CA",
      mainEntity: { "@type": "ItemList", numberOfItems: here.length, itemListElement: here.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `https://torontogadgets.com/shop/${p.slug}`, name: p.name })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://torontogadgets.com/" },
      { "@type": "ListItem", position: 2, name: "Used laptops in Toronto", item: URL }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link></nav>
        <h1>Used laptops for sale in Toronto</h1>
        <p className="gd-dek">Dell, HP, Lenovo ThinkPad and Microsoft Surface. Tell us what you need it for and we&apos;ll help you pick. We test every laptop by hand, tell you its real condition, and stand behind it for 15 days.</p>
        <p className="us-help"><Link className="tg-btn" href="/find">Help me choose</Link><Link className="tg-btn ghost" href="/32gb-laptops">Laptops with 32GB RAM</Link><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </header>
      <section className="shell gd-shop" id="shop">
        <div className="kick"><span>Here today, lowest price first</span><Link href="/shop?dept=computers">See all computers →</Link></div>
        <div className="product-grid">{groups.map(({ key, items }, i) => <ProductCard key={key} p={items[0]} options={items} priority={i < 4} />)}</div>
      </section>
      <section className="shell us-budget" id="budget">
        <div className="kick"><span>What would you like to spend?</span><Link href="/find">Help me choose →</Link></div>
        <ul>{budgets.map((b) => <li key={b.title}><h2>{b.title}</h2><p>{b.text}</p>{b.models.map((m) => <Link key={m.id} href={productHref(m)}><span>{m.name}</span><b>{money(m.price)}</b></Link>)}</li>)}</ul>
      </section>
      <section className="shell">
        <div className="kick"><span>Know the model you want?</span></div>
        <div className="us-grid">
          {cards.map(({ f, count, low }) => (
            <Link key={f.slug} href={`/used/${f.slug}`}>
              <h2>{familyHeading(f).replace(/^Used /, "")}</h2>
              <p>{f.intro}</p>
              <span>{count ? `In stock from ${money(low)}` : "Tell me when one comes in"} →</span>
            </Link>
          ))}
        </div>
      </section>
      {gone.length > 0 && (
        <section className="shell us-more">
          <div className="kick"><span>Just missed one of these?</span></div>
          <p>These are sold, but tell us which one you liked and we&apos;ll look for another for you.</p>
          <div className="us-links">{gone.map((p) => <Link key={p.id} href={productHref(p)}>{p.name}</Link>)}</div>
        </section>
      )}
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p className="us-help">Already have a laptop that&apos;s slow or broken? <Link href="/repairs/laptop-repair-toronto" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>See laptop repair in Toronto →</Link></p>
        <p className="us-help">Want to know what a model can take before you buy? <Link href="/models" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>Compare max RAM, SSD slots and weight →</Link></p>
        <p className="mag-note">Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.</p>
      </section>
      <CompareTray />
    </div>
  );
}
