import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import RequestForm from "./RequestForm";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/request`;
export const metadata: Metadata = {
  title: { absolute: "Can’t find a device? We’ll look for it | Toronto Gadgets" },
  description: "Tell us which laptop, phone, tablet or gadget you want and your budget. We look for it in Toronto and email you when we find one. Free to ask.",
  alternates: { canonical: url },
};
const jsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
  { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
  { "@type": "ListItem", position: 2, name: "Find it for me", item: url },
] };

export default function RequestPage() {
  return (
    <div className="mag gd rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Find it for me</span></nav>
          <h1>Can’t find it? <em className="it">We’ll look for it.</em></h1>
          <p className="gd-dek">Tell us the device you want and leave your email. We’ll look around and come back to you with what we find.</p>
        </div>
        <div className="rq-art" aria-hidden="true">
          <span className="o lap"><Image src="/tg-cut/mbp.webp" width={720} height={500} alt="" priority sizes="(max-width:600px) 240px, 340px" /></span>
          <span className="o bud"><Image src="/tg-cut/buds.webp" width={300} height={300} alt="" sizes="120px" /></span>
          <span className="o wat"><Image src="/tg-cut/watch.webp" width={300} height={300} alt="" sizes="120px" /></span>
          <span className="say q">Do you have a MacBook Air M2?</span>
          <span className="say a">Not today. Let us look.</span>
        </div>
      </header>
      <section className="shell rq-main" aria-label="Tell us what you want"><RequestForm /></section>
      <section className="shell rp-steps" aria-labelledby="rq-how">
        <h2 id="rq-how" className="sr-only">How it works</h2>
        <ol style={{ gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>
          <li><h3>You tell us</h3><p>The exact model, or just what it’s for.</p></li>
          <li><h3>We look for one</h3><p>We check what we have and what’s coming in.</p></li>
          <li><h3>We email you</h3><p>The details, the condition and the price. You decide.</p></li>
        </ol>
      </section>
    </div>
  );
}
