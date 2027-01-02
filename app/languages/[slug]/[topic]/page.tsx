import type { Metadata } from "next";
import Link from "next/link";
import Review from "../../Review";
import { notFound } from "next/navigation";
import { LANG_GUIDES, LANG_TOPICS, langGuideBySlug, langOf, topicAlternates } from "../../../data/language-guides";
import seconds from "../../../data/video-seconds.json";
import "../../../magazine.css";
import "../../../blog/guides.css";
import "../../../videos/videos.css";
import "../../languages.css";

const SITE = "https://torontogadgets.com";
const WHATSAPP = "https://api.whatsapp.com/send?phone=14372376895";
type Props = { params: Promise<{ slug: string; topic: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return LANG_GUIDES.flatMap(({ slug }) => LANG_TOPICS.map((t) => ({ slug, topic: t.path }))); }
const find = async (params: Props["params"]) => {
  const { slug, topic } = await params;
  const g = langGuideBySlug(slug);
  const t = LANG_TOPICS.find((x) => x.path === topic);
  if (!g || !t) notFound();
  return { g, t, l: langOf(g), c: g[t.key], url: `${SITE}/languages/${slug}/${topic}`, file: `repair-${slug}` };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { g, t, l, c, url, file } = await find(params);
  return {
    title: { absolute: c.title }, description: c.description, keywords: c.keywords,
    alternates: { canonical: url, languages: topicAlternates(SITE, t.path) },
    openGraph: {
      type: "article", siteName: "Toronto Gadgets", url, title: c.h1, description: c.description, locale: l.code, publishedTime: g.date,
      images: [t.key === "repair" ? { url: `${SITE}/guides/${file}.jpg`, width: 1080, height: 1080, alt: g.video.title } : { url: "/brand/social-share.png", width: 1200, height: 630 }],
    },
  };
}

export default async function LanguageGuidePage({ params }: Props) {
  const { g, t, l, c, url, file } = await find(params);
  const repair = t.key === "repair";
  const other = LANG_TOPICS.find((x) => x !== t)!;
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: c.h1, description: c.description, inLanguage: l.code, keywords: c.keywords.join(", "),
      datePublished: g.date, dateModified: g.date, mainEntityOfPage: url, image: repair ? `${SITE}/guides/${file}.jpg` : `${SITE}/brand/social-share.png`,
      author: { "@type": "Organization", name: "Toronto Gadgets", url: `${SITE}/about` }, publisher: { "@id": `${SITE}/#localbusiness` },
      ...(repair ? { video: {
        "@type": "VideoObject", name: g.video.title, description: `${g.video.topic}: ${g.video.steps.join(". ")}`, inLanguage: l.code, thumbnailUrl: `${SITE}/videos/${file}.jpg`,
        contentUrl: `${SITE}/videos/${file}.mp4`, uploadDate: `${g.date}T12:00:00-05:00`, duration: `PT${(seconds as Record<string, number>)[file]}S`,
      } } : {}),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: l.code, mainEntity: c.worries.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: l.name, item: `${SITE}/languages/${g.slug}` },
      { "@type": "ListItem", position: 3, name: c.h1, item: url }] },
  ];
  return (
    <div className="mag gd lg" lang={l.code} dir={l.dir}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/languages" lang="en">Languages</Link><span>/</span><Link href={`/languages/${g.slug}`}>{l.name}</Link></nav>
          <h1>{c.h1}</h1>
          <p className="gd-dek">{c.intro}</p>
          <div className="acts">
            <a className="mbtn" href={WHATSAPP} target="_blank" rel="noopener noreferrer">{l.ctaWhatsApp}</a>
            {repair ? <Link className="mbtn o" href="/repairs#quote">{l.ctaPhoto}</Link> : <Link className="mbtn o" href={l.shop ?? "/shop"}>{l.ctaShop}</Link>}
            <a className="mbtn o" href="tel:+14372376895" dir="ltr">(437) 237-6895</a>
          </div>
        </div>
      </header>
      <section className={repair ? "shell lg-worry with-video" : "shell lg-worry"}>
        <div>
          <h2>{g.know}</h2>
          {c.worries.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
        {repair && (
          <figure>
            <video controls playsInline muted preload="none" poster={`/videos/${file}.jpg`} width={1080} height={1920} aria-label={g.video.title}>
              <source src={`/videos/${file}.mp4`} type="video/mp4" />
            </video>
          </figure>
        )}
      </section>
      <section className="shell lg-services">
        <div><h2>{c.how}</h2><ol>{c.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
        <div className="lg-side"><p className="lg-reply">{l.reply}</p></div>
      </section>
      <section className="shell us-more">
        <p className="lg-next"><Link href={`/languages/${g.slug}/${other.path}`}>{g[other.key].h1}</Link></p>
        <p className="mag-note">{l.independent}</p>
        <nav className="lg-others" aria-label="Languages" dir="ltr" lang="en">
          <Link href={t.english} hrefLang="en">English</Link>
          {LANG_GUIDES.map((o) => <Link key={o.slug} href={`/languages/${o.slug}/${t.path}`} hrefLang={langOf(o).code} lang={langOf(o).code} aria-current={o.slug === g.slug ? "page" : undefined}>{langOf(o).name}</Link>)}
        </nav>
      </section>
      <Review l={l} />
    </div>
  );
}
