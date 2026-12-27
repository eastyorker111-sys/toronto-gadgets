import type { Metadata } from "next";
import Link from "next/link";
import { guideVideos, videoAlt } from "../blog/all-guides";
import "../magazine.css";
import "../blog/guides.css";
import "./videos.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/videos`;
const description = "20-second videos from TG Toronto Gadgets: what to check on a broken phone, iPad, MacBook or hard drive, and how to choose a used laptop.";
export const metadata: Metadata = {
  title: { absolute: "Phone, Laptop & iPad Repair Videos | Toronto Gadgets" }, description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "Short videos from Toronto Gadgets", description, images: [{ url: `${SITE}/guides/${guideVideos[0].slug}.jpg`, width: 1080, height: 1080 }] },
};
const jsonLd = [
  { "@context": "https://schema.org", "@type": "CollectionPage", name: "Toronto Gadgets videos", url, description, hasPart: guideVideos.map((g) => ({ "@type": "WebPage", name: g.video.title, url: `${url}/${g.slug}` })) },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: "Videos", item: url }] },
];

export default function VideosPage() {
  return (
    <div className="mag gd">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-hub-head">
        <h1>Quick help, <span className="it">in 20 seconds.</span></h1>
        <p className="gd-dek">Phone, iPad, MacBook and laptop repair tips from Toronto, and help choosing a used laptop. No sound needed.</p>
      </header>
      <section className="shell vd-grid" aria-label="Videos">
        {guideVideos.map((g) => (
          <Link key={g.slug} href={`/videos/${g.slug}`} className="vd-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/videos/${g.slug}.jpg`} alt={videoAlt(g)} width={1080} height={1920} loading="lazy" />
            <h2>{g.video.title}</h2>
          </Link>
        ))}
      </section>
    </div>
  );
}
