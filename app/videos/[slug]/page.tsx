import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guideVideos, videoAlt } from "../../blog/all-guides";
import GuideVideoPlayer from "../GuideVideoPlayer";
import seconds from "../../data/video-seconds.json";
import "../../magazine.css";
import "../../blog/guides.css";

const SITE = "https://torontogadgets.com";
export const dynamicParams = false;
export function generateStaticParams() { return guideVideos.map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return guideVideos.find((g) => g.slug === slug) ?? notFound();
};
const about = (g: (typeof guideVideos)[number]) => `${g.topic ?? "Quick help"}: ${g.video.steps.join(". ")}. A 20-second video from Toronto Gadgets.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await find(params);
  const url = `${SITE}/videos/${g.slug}`;
  return {
    title: { absolute: `${g.video.title} (Video)` }, description: about(g), keywords: g.keywords, alternates: { canonical: url },
    openGraph: { type: "video.other", siteName: "Toronto Gadgets", locale: "en_CA", url, title: g.video.title, description: about(g),
      images: [{ url: `${SITE}/videos/${g.slug}.jpg`, width: 1080, height: 1920, alt: videoAlt(g) }], videos: [{ url: `${SITE}/videos/${g.slug}.mp4`, type: "video/mp4", width: 1080, height: 1920 }] },
  };
}

export default async function VideoPage({ params }: Props) {
  const g = await find(params);
  const url = `${SITE}/videos/${g.slug}`;
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "VideoObject", "@id": `${url}#video`, name: g.video.title, description: about(g), url, mainEntityOfPage: url,
      thumbnailUrl: [`${SITE}/videos/${g.slug}.jpg`], contentUrl: `${SITE}/videos/${g.slug}.mp4`, uploadDate: `${g.date}T12:00:00-05:00`,
      duration: `PT${(seconds as Record<string, number>)[g.slug]}S`, inLanguage: "en-CA", ...(g.keywords ? { keywords: g.keywords.join(", ") } : {}), transcript: [g.video.hook, g.video.hook2, ...g.video.steps].join(". "),
      publisher: { "@id": `${SITE}/#localbusiness` } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: "Videos", item: `${SITE}/videos` },
      { "@type": "ListItem", position: 3, name: g.video.title, item: url }] },
  ];
  return (
    <div className="mag gd">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="shell vd-post">
        <GuideVideoPlayer slug={g.slug} video={g.video} big />
        <div>
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/videos">Videos</Link></nav>
          {g.topic && <p className="gd-kicker">{g.topic}</p>}
          <h1>{g.video.title}</h1>
          <div className="gd-prose"><p>{g.quick}</p><h2>In this video</h2><ol className="gd-steps">{g.video.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
          <div className="acts">
            <Link className="mbtn" href={g.href}>Read the full guide →</Link>
            <a className="mbtn o" href="tel:+14372376895">Call (437) 237-6895</a>
          </div>
        </div>
      </article>
    </div>
  );
}
