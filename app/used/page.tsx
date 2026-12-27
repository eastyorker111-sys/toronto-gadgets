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
  description: `Looking for a used laptop in Toronto? See what we have today${low ? `, from ${low}` : ""}. We test each one by hand and tell you its real condition. 15-day warranty, free pickup.`,
  alternates: { canonical: URL },
};

const faq: [string, string][] = [
  ["Which used laptop should I get?", "Tell us what you'll use it for and what you'd like to spend, and we'll point you to one that fits. For school, email and video calls, one of our lower-priced laptops is usually plenty. If you do design, video or engineering work, look at the workstations."],
  ["How do I know it works?", "We test every laptop by hand before we list it: screen, keyboard, battery, ports, Wi-Fi and camera. Then we grade it, so you know its real condition before you pay."],
  ["Can I see it before I buy?", "Yes. Text us at (437) 237-6895 and we'll send you real photos of the exact laptop. You can also check it in person when you pick it up in East York."],
  ["What if something goes wrong?", "You have our 15-day warranty. If your laptop has a major defect, tell us within 15 days and we'll repair it, replace it or refund you."],
  ["I'm not in Toronto. Can you send it to me?", "Yes. We ship anywhere in Canada with Canada Post, and you get a tracking number by email."],
];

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
        <h1>Used laptops in Toronto</h1>
        <p className="gd-dek">Tell us what you need it for and we&apos;ll help you pick. We test every laptop by hand, tell you its real condition, and stand behind it for 15 days.</p>
        <p className="us-help"><Link className="tg-btn" href="/find">Help me choose</Link><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </header>
      <section className="shell gd-shop" id="shop">
        <div className="kick"><span>Here today, lowest price first</span><Link href="/shop?dept=computers">See all computers →</Link></div>
        <div className="product-grid">{groups.map(({ key, items }, i) => <ProductCard key={key} p={items[0]} options={items} priority={i < 4} />)}</div>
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
        <p className="mag-note">Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.</p>
      </section>
      <CompareTray />
    </div>
  );
}
