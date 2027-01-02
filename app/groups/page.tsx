import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import GroupForm from "./GroupForm";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";
import "../contact/contact.css";
import "./groups.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/groups`;
export const metadata: Metadata = {
  title: { absolute: "Laptop store link for staff and members | Toronto Gadgets" },
  description: "Give your staff or members their own link to our shop: tested laptops, a 15-day warranty and free tracked delivery in Ontario and Quebec. Free to set up.",
  alternates: { canonical: url },
};
// What the shop does today, in words. The free delivery is the starting extra in shop/groups.mjs (GROUP_START).
const FAQ: [string, string, React.ReactNode?][] = [
  ["What does it cost our group?", "Nothing. Setting up the link is free, and there is no contract and no minimum."],
  ["Are the prices different?", "The prices are the same as on our website. What your people get on top is free tracked Canada Post delivery in Ontario and Quebec. Elsewhere in Canada they pay our normal delivery price."],
  ["Do you tell us who bought what?", "No. If you want a report, we send totals only: how many orders came through your link and how much they added up to. Names and orders stay between us and the buyer."],
  ["Can people outside the group use the link?", "Anyone who has the link can open it, so share it where your people look: a staff page, a newsletter or a group chat."],
  ["We want to buy for the whole office.", "Then a quote suits you better. Tell us how many you need.", <> <Link key="q" href="/quote">Get a written quote now</Link></>],
  ["What if something is wrong with a laptop?", "Every buyer gets our own 15-day warranty, the same as in the shop.", <> <Link key="w" href="/returns#warranty">See what’s covered</Link></>],
];
const jsonLd = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "For staff and members", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function GroupsPage() {
  return (
    <div className="mag gd rp ct">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">For staff and members</span></nav>
          <h1>Your group’s own link <em className="it">to our shop.</em></h1>
          <p className="gd-dek">For companies, associations, alumni groups, unions and clubs. Your people open it, see your group’s name, and get free delivery in Ontario and Quebec on laptops we tested by hand.</p>
          <div className="acts"><a className="mbtn" href="#ask">Ask for your link</a></div>
        </div>
        <div className="gs-art" aria-hidden="true">
          <span className="strip">Welcome, [your group’s name]</span>
          <div className="in">
            <span><Image src="/tg-cut/mbp.webp" width={720} height={500} alt="" priority sizes="200px" /></span>
            <span><Image src="/tg-cut/head2.webp" width={400} height={460} alt="" sizes="200px" /></span>
            <span><Image src="/tg-cut/watch.webp" width={300} height={300} alt="" sizes="200px" /></span>
            <span><Image src="/tg-cut/buds.webp" width={300} height={300} alt="" sizes="200px" /></span>
          </div>
        </div>
      </header>
      <section className="shell rp-steps" aria-labelledby="gs-how">
        <h2 id="gs-how" className="sr-only">How it works</h2>
        <ol style={{ gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>
          <li><h3>You ask</h3><p>Tell us the name of your group and who to write to.</p></li>
          <li><h3>We make the link</h3><p>You share it on your staff page, in a newsletter or in a chat.</p></li>
          <li><h3>Your people shop</h3><p>They pay us directly. Pickup in Toronto is free, and so is tracked delivery in Ontario and Quebec. We ship to the rest of Canada too.</p></li>
        </ol>
      </section>
      <section className="shell gs-main" id="ask" aria-label="Ask for your link"><GroupForm /></section>
      <section className="shell gs-faq" aria-labelledby="gs-faq">
        <h2 id="gs-faq">Good to know</h2>
        <dl>{FAQ.map(([q, a, more]) => <div key={q}><dt>{q}</dt><dd>{a}{more}</dd></div>)}</dl>
      </section>
    </div>
  );
}
