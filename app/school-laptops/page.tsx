import type { Metadata } from "next";
import Link from "next/link";
import SchoolFinder from "./SchoolFinder";
// @ts-ignore plain JS module shared with the tests
import { PROGRAMS, SCHOOLS } from "../../shop/school-programs.mjs";
import "../shop/shop.css";
import "../shop/tools.css";
import "./school.css";

const SITE = "https://torontogadgets.com";
export const metadata: Metadata = {
  title: { absolute: "Laptop requirements by school program, Ontario | Toronto Gadgets" },
  description: "Pick your Ontario college or university program. See the laptop specs the school publishes and which tested laptops in Toronto meet them, with prices.",
  alternates: { canonical: `${SITE}/school-laptops` },
};
type P = { slug: string; school: string; program: string };

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Laptops by school program", item: `${SITE}/school-laptops` },
  ] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SchoolFinder />
      <section className="shell sl-all">
        <h2 className="sl-h">Every program we’ve read</h2>
        <div className="sl-schools">
          {Object.entries(SCHOOLS as Record<string, { name: string }>).map(([k, s]) => (
            <div key={k}><h3>{s.name}</h3><ul>{(PROGRAMS as P[]).filter((p) => p.school === k).map((p) => <li key={p.slug}><Link href={`/school-laptops/${p.slug}`} prefetch={false}>{p.program}</Link></li>)}</ul></div>
          ))}
        </div>
        <p className="sl-sub">Don’t see yours? Send us the link to your school’s list on the <Link href="/contact">contact page</Link>, and we’ll check our laptops against it.</p>
        <p className="sl-fine">We read these lists on the schools’ own websites. Toronto Gadgets isn’t connected to any school, and no school has reviewed or recommended us. Lists change, so check yours before you buy.</p>
      </section>
    </>
  );
}
