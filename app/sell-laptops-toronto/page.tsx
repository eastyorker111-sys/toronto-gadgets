import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Icon from "../components/Icon";
import SellForm from "./SellForm";
import "../magazine.css";
import "../blog/guides.css";
import "../repairs/repairs.css";
import "../contact/contact.css";
import "./sell.css";

const SITE = "https://torontogadgets.com";
const url = `${SITE}/sell-laptops-toronto`;
const WHATSAPP = `https://api.whatsapp.com/send?phone=14372376895&text=${encodeURIComponent("Hi Toronto Gadgets, our office has computers to sell. ")}`;
const title = "Sell Old Office Computers in Toronto, Data Wiped | Toronto Gadgets";
const description = "Office changing computers? We buy used business laptops and desktops in Toronto and the GTA. Pickup at your office, every drive wiped, and a wipe certificate for your files.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Toronto Gadgets", url, title: "We buy your old office computers", description, images: [{ url: `${SITE}/opengraph-image`, width: 1200, height: 630, alt: "Toronto Gadgets" }] },
};

const STEPS: [string, string][] = [
  ["Send your list", "The models, how many, and what works. Paste it from a spreadsheet or send pictures."],
  ["Get a written offer", "We put the price in writing before anything leaves your office. If it doesn't suit you, that's fine."],
  ["We pick them up", "We agree on a day, come to your office, count the computers with you and sign the list."],
  ["We wipe and you get the paper", "We wipe every drive before a computer is used or sold again, and send you the certificate."],
];

const FAQ: [string, string][] = [
  ["What do you buy?", "Mostly business laptops like Lenovo ThinkPad, Dell Latitude and Precision, HP EliteBook and ZBook, Microsoft Surface and MacBook. Desktops, workstations and iMacs too. Have monitors, docks or something else? Add it to your list and we'll tell you."],
  ["How many do we need to have?", "A few is fine, and so is a whole office. Tell us the number so we can plan for it."],
  ["Where do you pick up?", "At offices in Toronto and the GTA. Tell us your area and the floor, and we'll agree on a day that suits you. If pickup costs anything, it's in the written offer, so you know before you decide."],
  ["What should we do before you come?", "Copy the files you need. Sign out of accounts like iCloud, and remove the computers from your company's system, such as Intune, Autopilot or Apple Business Manager. A locked computer can't be used again, so we can't pay for it as a working one."],
  ["How do you wipe the drives?", "It depends on the drive, because an SSD and an older hard drive need different methods. We write the method, the date and the result for each drive on your certificate. Does your company need a certain method? Tell us before pickup and we'll say if we can do it."],
  ["What if a drive can't be wiped?", "We take it out and give it back to you. It doesn't go into another computer, and the certificate says so."],
  ["Can we keep our drives, or wipe them ourselves?", "Yes to both. Take the drives out and we'll price the computers without them. If you erase them first, we still wipe them again on our side."],
  ["Is the certificate from an accredited company?", "It's our own signed record of what we did to each drive. We're a local computer shop, not an accredited data destruction company. If your rules ask for one, keep your drives and sell us the computers without them."],
  ["Do you take broken ones?", "Tell us what's wrong with each one and we'll say if we can use it."],
  ["What happens to the computers?", "We test them, upgrade what we can, like the SSD, the memory or the graphics card, and sell them in our shop. So your old computers get used again."],
  ["How much will we get?", "It depends on the model, the age and the condition, so we don't put a number here. Send your list and we'll give you one."],
  ["Can I sell or trade in my own laptop?", "This page is for companies and offices, and we don't do trade-ins. If your own laptop is slow or broken, we can look at a repair or an upgrade instead."],
];

// Example rows only: made-up serial numbers, so nobody takes them for a real customer's computers.
const SAMPLE: [string, string, string, string][] = [
  ["Lenovo ThinkPad T14", "EXAMPLE-01", "SSD, 512 GB", "Wiped and checked"],
  ["Dell Latitude 7420", "EXAMPLE-02", "SSD, 256 GB", "Wiped and checked"],
  ["HP EliteDesk 800", "EXAMPLE-03", "Hard drive, 1 TB", "Could not be wiped. Given back"],
];

const jsonLd = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Sell office computers", item: url },
  ] },
  { "@context": "https://schema.org", "@type": "Service", name: "Office computer buyback with pickup and data wiping", serviceType: "Used office computer buyback", url, description,
    provider: { "@id": `${SITE}/#localbusiness` }, areaServed: { "@type": "AdministrativeArea", name: "Greater Toronto Area, ON" }, audience: { "@type": "BusinessAudience", name: "Companies and offices" } },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
];

export default function SellLaptopsPage() {
  return (
    <div className="mag gd ct rp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Sell office computers</span></nav>
          <h1>We buy your old <em className="it">office computers.</em></h1>
          <p className="gd-dek">New ones coming in? We know the worry is the files on the old ones. Send us your list: we make you an offer, pick them up, wipe every drive and give you a certificate for your records.</p>
          <div className="acts">
            <a className="mbtn" href="#list">Send your list</a>
            <a className="mbtn o" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Send pictures on WhatsApp</a>
          </div>
        </div>
        <div className="ct-art" aria-hidden="true">
          <span className="o lap"><Image src="/tg-cut/lat.webp" width={720} height={500} alt="" priority sizes="(max-width:600px) 240px, 340px" /></span>
          <span className="o hd"><Image src="/tg-cut/p53.webp" width={400} height={300} alt="" sizes="160px" /></span>
          <span className="say q">We have 15 old ThinkPads.</span>
          <span className="say a">We&apos;ll come and get them.</span>
        </div>
      </header>

      <section className="shell ct-main" id="list" aria-label="Send us your list">
        <SellForm whatsapp={WHATSAPP} />
        <div>
          <ul className="ct-ways">
            <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={24} /><span><b>WhatsApp</b><small>Send pictures or your list</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><a href="tel:+14372376895"><Icon name="phone" size={24} /><span><b>(437) 237-6895</b><small>Call or text</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><a href="mailto:info@torontogadgets.com?subject=Office%20computers%20to%20sell"><Icon name="mail" size={24} /><span><b>info@torontogadgets.com</b><small>Attach a spreadsheet if you have one</small></span><span className="go" aria-hidden="true">→</span></a></li>
            <li><div className="row"><Icon name="pin" size={24} /><span><b>East York, Toronto</b><small>We pick up in Toronto and the GTA</small></span></div></li>
          </ul>
        </div>
      </section>

      <section className="shell rp-steps" aria-labelledby="sl-how">
        <h2 id="sl-how" className="sr-only">How it works</h2>
        <ol style={{ gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" }}>
          {STEPS.map(([h, t]) => <li key={h}><h3>{h}</h3><p>{t}</p></li>)}
        </ol>
      </section>

      <section className="shell sl-cert" id="certificate" aria-labelledby="sl-cert-h">
        <div>
          <h2 id="sl-cert-h">A certificate that lists every drive.</h2>
          <p>If someone asks later what happened to the old computers, you have the answer on paper. One line for each computer, signed by us.</p>
          <ul>
            <li>The make, model and serial number</li>
            <li>The drive, and its own serial number</li>
            <li>How and when it was wiped, and who did it</li>
            <li>The result, also when a drive could not be wiped</li>
          </ul>
        </div>
        <figure>
          <div className="sl-paper">
            <p className="top"><b>Drive wipe certificate</b><span>Example</span></p>
            <div className="sl-scroll" tabIndex={0} role="region" aria-label="Example certificate"><table>
              <thead><tr><th scope="col">Computer</th><th scope="col">Serial number</th><th scope="col">Drive</th><th scope="col">Result</th></tr></thead>
              <tbody>{SAMPLE.map(([c, n, d, res]) => <tr key={n}><th scope="row">{c}</th><td data-col="Serial">{n}</td><td data-col="Drive">{d}</td><td data-col="Result">{res}</td></tr>)}</tbody>
            </table></div>
          </div>
          <figcaption>A shortened example. Yours also has the drive serial numbers, the method, the dates and our signature.</figcaption>
        </figure>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Good to know</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="shell ct-doors" aria-label="More for your office">
        <Link href="/quote">
          <span><h2>Need replacements too?</h2><p>Pick the laptops and how many, and get a written quote.</p><b>Get a quote now →</b></span>
          <span className="art" aria-hidden="true"><Image src="/tg-cut/hub.webp" width={300} height={300} alt="" sizes="150px" /></span>
        </Link>
        <Link className="biz" href="/repairs/ssd-ram-upgrade-toronto">
          <span><h2>Or keep them longer?</h2><p>More memory or a bigger SSD can be enough.</p><b>See upgrades →</b></span>
          <span className="art" aria-hidden="true"><Image src="/tg-cut/drive.webp" width={300} height={300} alt="" sizes="150px" /></span>
        </Link>
      </section>
    </div>
  );
}
