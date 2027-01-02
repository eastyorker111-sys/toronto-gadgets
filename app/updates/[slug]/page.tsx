import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { longDate, updates } from "../all";
import GoogleFavourite from "../../components/GoogleFavourite";
import "../../magazine.css";
import "../../blog/guides.css";
import "../updates.css";

const SITE = "https://torontogadgets.com";
export const dynamicParams = false;
export function generateStaticParams() { return updates.map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const u = updates.find((x) => x.slug === slug);
  if (!u) notFound();
  return u;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await find(params);
  const url = `${SITE}/updates/${u.slug}`;
  return {
    title: { absolute: `${u.seoTitle} | Toronto Gadgets` },
    description: u.description,
    alternates: { canonical: url, types: { "application/rss+xml": `${SITE}/updates.xml` } },
    openGraph: { type: "article", siteName: "Toronto Gadgets", locale: "en_CA", url, title: u.title, description: u.description, publishedTime: u.date, modifiedTime: u.updated ?? u.date, images: [{ url: `${SITE}${u.image}`, alt: u.alt }] },
  };
}

export default async function UpdatePage({ params }: Props) {
  const u = await find(params);
  const url = `${SITE}/updates/${u.slug}`;
  const more = updates.filter((x) => x.slug !== u.slug).slice(0, 4);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "BlogPosting", headline: u.title, description: u.description, articleBody: u.text.join("\n\n"), datePublished: u.date, dateModified: u.updated ?? u.date, inLanguage: "en-CA", mainEntityOfPage: url, isPartOf: { "@id": `${SITE}/updates#blog` },
      image: { "@type": "ImageObject", url: `${SITE}${u.image}`, caption: u.alt },
      author: { "@type": "Organization", name: "Toronto Gadgets", url: `${SITE}/about` }, publisher: { "@id": `${SITE}/#localbusiness` }, about: { "@type": "WebPage", url: `${SITE}${u.link.href}` } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Updates", item: `${SITE}/updates` },
      { "@type": "ListItem", position: 3, name: u.title, item: url },
    ] },
  ];
  return (
    <div className="mag gd">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="shell up-post">
        <div>
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/updates">Updates</Link></nav>
          <h1>{u.title}</h1>
          <p className="gd-by"><time dateTime={u.date}>{longDate(u.date)}</time></p>
          <div className="text">{u.text.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="acts">
            <Link className="mbtn" href={u.link.href}>{u.link.label} →</Link>
            <a className="mbtn o" href="tel:+14372376895">Call (437) 237-6895</a>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="up-pic" src={u.image} alt={u.alt} width={1080} height={1080} fetchPriority="high" />
      </article>
      <GoogleFavourite />
      {more.length > 0 && (
        <section className="shell gd-more">
          <div className="kick"><span>More updates</span><Link href="/updates">All updates →</Link></div>
          <div className="mag-index">{more.map((o) => <Link key={o.slug} href={`/updates/${o.slug}`}><h3>{o.title}</h3><small>{longDate(o.date)}</small></Link>)}</div>
        </section>
      )}
    </div>
  );
}
