import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProgramFits from "../ProgramFits";
// @ts-ignore plain JS module shared with the tests
import { PROGRAMS, SCHOOLS, needRows, programBySlug } from "../../../shop/school-programs.mjs";
import "../../shop/shop.css";
import "../../shop/tools.css";
import "../school.css";

const SITE = "https://torontogadgets.com";
type Program = { slug: string; school: string; program: string; need: { windows?: string; storage?: number }; mac: string | null; tip: string; note?: string; also: string[]; source: string; read: string; year?: string; more?: [string, string][] };
type Props = { params: Promise<{ slug: string }> };
const ALL = PROGRAMS as Program[];
const SCHOOL = SCHOOLS as Record<string, { name: string; short: string }>;
export const dynamicParams = false;
export function generateStaticParams() { return ALL.map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => {
  const p = programBySlug((await params).slug) as Program | undefined;
  if (!p) notFound();
  return p;
};
/** "Nursing at Conestoga", but not "U of T Scarborough, any program at U of T". */
const full = (p: Program) => (p.program.startsWith(SCHOOL[p.school].short) ? p.program : `${SCHOOL[p.school].short} ${p.program}`);
const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const MAC: Record<string, string> = {
  yes: "Yes, a Mac is allowed. Check the list for the version it asks for.",
  no: "No. The school’s page says a Mac isn’t accepted or isn’t recommended for this program, so get a Windows laptop.",
  advised: "It may work, but the school’s page leans toward Windows. Ask your program before you buy a Mac.",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  const rows = Object.fromEntries(needRows(p) as [string, string][]);
  return {
    title: { absolute: `${full(p)}: laptop requirements | Toronto Gadgets` },
    description: `What laptop you need for ${full(p)}: ${[rows.Memory, rows.Storage].filter(Boolean).join(", ")}. See the whole list and the tested laptops in Toronto that fit it.`,
    alternates: { canonical: `${SITE}/school-laptops/${p.slug}` },
  };
}

export default async function ProgramPage({ params }: Props) {
  const p = await find(params);
  const s = SCHOOL[p.school], name = full(p);
  const rows = needRows(p) as [string, string][];
  const url = `${SITE}/school-laptops/${p.slug}`;
  const pro = /Pro/.test(p.need.windows ?? "");
  const faq: [string, string][] = [
    [`What laptop do I need for ${name}?`, `The school’s page lists: ${rows.filter(([k]) => k !== "Mac").map(([k, v]) => `${k.toLowerCase()}: ${v}`).join("; ")}.`],
    ...(p.mac ? [["Can I use a Mac?", MAC[p.mac]] as [string, string]] : []),
    ["Is a used laptop okay?", "The specs are what we can check, and every used laptop here is tested by hand and graded. If your school has a rule about age or warranty, ask them first. Ours come with a 15-day warranty."],
    ["Can I see it before I buy?", "Yes. Pickup in East York is free, or we ship anywhere in Canada with Canada Post, tracked. You can also text us at (437) 237-6895 for photos."],
  ];
  const others = ALL.filter((o) => o.school === p.school && o.slug !== p.slug);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Laptops by school program", item: `${SITE}/school-laptops` },
      { "@type": "ListItem", position: 3, name, item: url },
    ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="shell sl-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="sl-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/school-laptops">Laptops by school program</Link></nav>
      <h1>{name}: which laptop do you need?</h1>
      <p className="sl-lead">{p.tip}</p>
      <section className="sl-list">
        <h2 className="sl-h">What the school’s page asks for</h2>
        <dl className="sl-need">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {p.note && <p className="sl-note">{p.note}</p>}
        {pro && <p className="sl-note">The list asks for the Pro version of Windows. Ask us which version is on the laptop you like before you buy.</p>}
        <p className="sl-also"><b>Also on the list:</b> {p.also.join(". ")}.</p>
        <p className="sl-src">From <a href={p.source} target="_blank" rel="noopener noreferrer">{s.name}’s own page ↗</a>{p.year ? `, for ${p.year}` : ""}, read {day(p.read)}.
          {p.more && <> Same list: {p.more.map(([t, u], i) => <span key={u}>{i ? ", " : ""}<a href={u} target="_blank" rel="noopener noreferrer">{t} ↗</a></span>)}.</>} Lists change, so look at it again before you buy.</p>
      </section>
      <ProgramFits need={p.need} />
      <section className="sl-faq">
        <h2 className="sl-h">Questions</h2>
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="sl-all">
        <h2 className="sl-h">{others.length ? `More ${s.short} programs` : "More programs"}</h2>
        <div className="sl-links">{others.map((o) => <Link key={o.slug} href={`/school-laptops/${o.slug}`} prefetch={false}>{o.program}</Link>)}<Link href="/school-laptops">All schools</Link></div>
        <p className="sl-fine">Toronto Gadgets is an independent shop. We aren’t connected to {s.name}, and the school hasn’t reviewed or recommended us or these laptops.</p>
      </section>
    </div>
  );
}
