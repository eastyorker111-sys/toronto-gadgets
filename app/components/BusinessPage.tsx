// Shared layout for the business pages with a short form: office care, IT companies, schools and clinics.
// Each page brings its own words; children sit between the steps and the questions.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AskForm, { type AskPick } from "./AskForm";
import Icon from "./Icon";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";
import "../contact/contact.css";
import "./business-page.css";

const SITE = "https://torontogadgets.com";
type Art = { src: string; width: number; height: number };
type Door = { href: string; h: string; p: string; cta: string; art: Art };

export type BusinessCopy = {
  path: string; crumb: string; parent?: { href: string; name: string };
  title: string; description: string; shareTitle: string;
  h1: React.ReactNode; dek: string; cta: string; second: { href: string; label: string };
  art: [Art, Art]; say: [string, string];
  form: { topic: string; heading: string; picks: AskPick[]; askLabel: string; askHint: string; org: string; done: string };
  hello: string; mailSubject: string; mailHint: string; place: string;
  steps: [string, string][]; faq: [string, string][]; note?: string;
  service: { name: string; type: string; audience: string; areaServed: unknown };
  doors: [Door, Door];
};

export const businessMetadata = (c: BusinessCopy): Metadata => ({
  title: { absolute: c.title },
  description: c.description,
  alternates: { canonical: SITE + c.path },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url: SITE + c.path, title: c.shareTitle, description: c.description, images: [{ url: `${SITE}/opengraph-image`, width: 1200, height: 630, alt: "Toronto Gadgets" }] },
});

export default function BusinessPage({ copy: c, children }: { copy: BusinessCopy; children?: React.ReactNode }) {
  const url = SITE + c.path;
  const whatsapp = `https://api.whatsapp.com/send?phone=14372376895&text=${encodeURIComponent(c.hello)}`;
  const trail = [{ name: "Home", item: `${SITE}/` }, ...(c.parent ? [{ name: c.parent.name, item: SITE + c.parent.href }] : []), { name: c.crumb, item: url }];
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })) },
    { "@context": "https://schema.org", "@type": "Service", name: c.service.name, serviceType: c.service.type, url, description: c.description, provider: { "@id": `${SITE}/#localbusiness` }, areaServed: c.service.areaServed, audience: { "@type": "BusinessAudience", name: c.service.audience } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  const [big, small] = c.art;
  return (
    <div className="mag gd ct rp bp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span>{c.parent && <><Link href={c.parent.href}>{c.parent.name}</Link><span>/</span></>}<span aria-current="page">{c.crumb}</span></nav>
          <h1>{c.h1}</h1>
          <p className="gd-dek">{c.dek}</p>
          <div className="acts">
            <a className="mbtn" href="#ask">{c.cta}</a>
            <Link className="mbtn o" href={c.second.href}>{c.second.label}</Link>
          </div>
        </div>
        <div className="ct-art" aria-hidden="true">
          <span className="o lap"><Image {...big} alt="" priority sizes="(max-width:600px) 240px, 340px" /></span>
          <span className="o hd"><Image {...small} alt="" sizes="160px" /></span>
          <span className="say q">{c.say[0]}</span>
          <span className="say a">{c.say[1]}</span>
        </div>
      </header>

      <section className="shell ct-main" id="ask" aria-label={c.cta}>
        <AskForm {...c.form} whatsapp={whatsapp} />
        <ul className="ct-ways">
          <li><a href={whatsapp} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={24} /><span><b>WhatsApp</b><small>Write, talk or send pictures</small></span><span className="go" aria-hidden="true">→</span></a></li>
          <li><a href="tel:+14372376895"><Icon name="phone" size={24} /><span><b>(437) 237-6895</b><small>Call or text</small></span><span className="go" aria-hidden="true">→</span></a></li>
          <li><a href={`mailto:info@torontogadgets.com?subject=${encodeURIComponent(c.mailSubject)}`}><Icon name="mail" size={24} /><span><b>info@torontogadgets.com</b><small>{c.mailHint}</small></span><span className="go" aria-hidden="true">→</span></a></li>
          <li><div className="row"><Icon name="pin" size={24} /><span><b>East York, Toronto</b><small>{c.place}</small></span></div></li>
        </ul>
      </section>

      <section className="shell rp-steps" aria-labelledby="bp-how">
        <h2 id="bp-how" className="sr-only">How it works</h2>
        <ol style={{ gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>{c.steps.map(([h, t]) => <li key={h}><h3>{h}</h3><p>{t}</p></li>)}</ol>
      </section>

      {children}

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Good to know</span></div>
        {c.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        {c.note && <p className="mag-note">{c.note}</p>}
      </section>

      <section className="shell ct-doors" aria-label="More for your team">
        {c.doors.map((d, i) => (
          <Link key={d.href} href={d.href} className={i ? "biz" : undefined}>
            <span><h2>{d.h}</h2><p>{d.p}</p><b>{d.cta} →</b></span>
            <span className="art" aria-hidden="true"><Image {...d.art} alt="" sizes="150px" /></span>
          </Link>
        ))}
      </section>
    </div>
  );
}
