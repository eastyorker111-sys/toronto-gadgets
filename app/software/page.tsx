import type { Metadata } from "next";
import Link from "next/link";
import { ProgramCard } from "./SoftwareStock";
// @ts-ignore plain JS module shared with the tests
import { KINDS, PROGRAMS } from "../../shop/software.mjs";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "./software.css";

const SITE = "https://torontogadgets.com";
type Program = { slug: string; name: string; kind: string };
const list = PROGRAMS as Program[];
const TITLE = "Will It Run My Software? Laptops for CAD, Video & Data";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: "Pick your program: AutoCAD, Revit, SolidWorks, Premiere Pro, Photoshop, Blender, MATLAB and more. See which laptops in our Toronto shop meet the maker's own requirements.",
  alternates: { canonical: `${SITE}/software` },
};

export default function Page() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: TITLE, url: `${SITE}/software`, inLanguage: "en-CA", publisher: { "@id": `${SITE}/#organization` },
      mainEntity: { "@type": "ItemList", itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/software/${p.slug}`, name: `Laptops for ${p.name}` })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Will it run my software?", item: `${SITE}/software` }] },
  ];
  return (
    <div className="mag gd used">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop?dept=computers">Computers</Link></nav>
        <h1>Will it run my software?</h1>
        <p className="gd-dek">Pick your program. We check our laptops against the software maker&apos;s own list and show you the ones that fit.</p>
      </header>
      {(KINDS as string[]).map((kind) => (
        <section key={kind} className="shell sw-group">
          <h2>{kind}</h2>
          <ul className="sw-progs">{list.filter((p) => p.kind === kind).map((p) => <ProgramCard key={p.slug} slug={p.slug} />)}</ul>
        </section>
      ))}
      <section className="shell us-more">
        <div className="kick"><span>Don&apos;t see your program?</span></div>
        <p>Tell us its name and what you do with it. We&apos;ll look up what it needs and tell you which laptop fits.</p>
        <p className="us-help"><Link className="tg-btn" href="/contact">Ask us</Link><Link className="tg-btn ghost" href="/powerful-laptops">Powerful laptops by work</Link><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </section>
    </div>
  );
}
