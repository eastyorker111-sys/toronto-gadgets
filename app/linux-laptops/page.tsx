import type { Metadata } from "next";
import Link from "next/link";
import CompareTray from "../compare/CompareTray";
import { shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the tests
import { linuxOf } from "../../shop/linux-ready.mjs";
import LinuxStock from "./LinuxStock";
import "../shop/shop.css";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "../models/models.css";
import "./linux.css";

const URL = "https://torontogadgets.com/linux-laptops";
const TITLE = "Linux-ready laptops in Toronto";
const DESC = "ThinkPad, Dell and HP laptops in stock in Toronto whose model is on Ubuntu's official certified list, with the link to check each one. 15-day warranty.";
export const metadata: Metadata = {
  title: { absolute: "Linux Laptops in Toronto: Ubuntu Certified Models | Toronto Gadgets" },
  description: DESC,
  alternates: { canonical: URL },
};

const FAQ: [string, string][] = [
  ["Do these laptops come with Linux?", "They come with Windows, but ask us before you order and we'll install Linux Mint in its place, so it's ready when you open it. You pick your own name and password the first time you turn it on."],
  ["Why Linux Mint and not Ubuntu?", "Linux Mint is free, easy if you're used to Windows, and its makers are happy for shops to sell computers with it installed. Ubuntu's owner has stricter rules for shops that use its name. If you'd rather have Ubuntu, Fedora or another Linux, you can download it for free and install it yourself."],
  ["Can I go back to Windows later?", "A Windows licence that came with a laptop from its maker stays with that laptop. Keep any Windows sticker on it. Installing Mint clears the drive, so you would need to install Windows again."],
  ["Do you help with Linux after I buy?", "We set it up, but we don't give Linux support after that. Linux Mint has a free forum and guides."],
  ["What does Ubuntu certified mean?", "Canonical, the company behind Ubuntu, tested that laptop model with the Ubuntu release we show. The certificate is for the model and that release. It isn't a check of the exact laptop you buy from us, and it isn't our own certificate. Linux Mint is built on Ubuntu, but the certificate doesn't cover Mint."],
  ["Will the normal Ubuntu download work?", "Often, but it isn't promised. Ubuntu says some of these models were sold with a custom Ubuntu version, and that the standard one may not work well, or at all. Open the Ubuntu page for the model and read its notes before you wipe anything."],
  ["Can I use a newer Ubuntu, or Fedora, Debian or Mint?", "Many people do, but the certificate only covers the release we show. Several of these are for older releases, so check that your version supports the processor, Wi-Fi and graphics."],
  ["How can I try it first?", "You can start Ubuntu from a USB stick and look around before you install it. Check Wi-Fi, sound, sleep and the camera. Back up your files before you install."],
  ["Which one should I pick?", "For coding and everyday work, a ThinkPad T14 or Dell Latitude with Intel graphics keeps things simple. For 3D or heavy jobs, look at the ThinkPad P series or Dell Precision. Tell us what you run and we'll help you choose."],
];

export default function LinuxLaptops() {
  const here = shopItems.filter((i) => i.stock > 0 && linuxOf(i));
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: TITLE, description: DESC, url: URL, inLanguage: "en-CA",
      mainEntity: { "@type": "ItemList", numberOfItems: here.length, itemListElement: here.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `https://torontogadgets.com/shop/${p.slug}`, name: p.name })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://torontogadgets.com/" },
      { "@type": "ListItem", position: 2, name: TITLE, item: URL }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used mg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link></nav>
        <h1>{TITLE}</h1>
        <p className="gd-dek">Want to run Ubuntu, Fedora or another Linux? Start with a model Ubuntu has already tested. Every laptop here is on its official certified list, and we link the page so you can check it yourself. Want it ready to go? We can install Linux Mint for you.</p>
        <p className="us-help"><a className="tg-btn" href="#stock">See what&apos;s here</a><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </header>
      <section className="shell"><div className="gd-quick"><h2>Good to know first</h2><p>These come with Windows. Want Linux instead? Ask us before you order and we&apos;ll install Linux Mint for you. We don&apos;t give Linux support after that. The certificate belongs to Ubuntu, and covers the model and the release shown, so the parts in ours can differ from the one it tested.</p></div></section>
      <LinuxStock />
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="shell us-more">
        <div className="kick"><span>Where to next?</span></div>
        <div className="us-links">
          <Link href="/models">Max RAM and SSD by model</Link>
          <Link href="/used/used-thinkpad-toronto">Used ThinkPads</Link>
          <Link href="/used/used-dell-laptops-toronto">Used Dell laptops</Link>
          <Link href="/repairs/ssd-ram-upgrade-toronto">SSD and RAM upgrades</Link>
          <Link href="/find">Help me choose</Link>
        </div>
        <p className="mag-note">Toronto Gadgets is an independent reseller, not affiliated with Linux Mint, Canonical, Ubuntu, Red Hat, Lenovo, Dell or HP.</p>
      </section>
      <CompareTray />
    </div>
  );
}
