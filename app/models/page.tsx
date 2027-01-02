import type { Metadata } from "next";
import Link from "next/link";
import { shopItems } from "../lib/shop";
import { MODEL_GUIDES, type ModelGuide } from "../data/model-guides";
import { MODEL_COMPARES } from "../data/model-compare";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "./models.css";

const SITE = "https://torontogadgets.com";
const TITLE = "ThinkPad, Dell, HP & Mac Specs: Max RAM, SSD, Weight";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: `Max RAM, SSD slots, charger and weight for ${MODEL_GUIDES.length} ThinkPad, Dell, HP, Surface and Mac models, side by side. See if yours can take more memory. From the makers' own spec sheets.`,
  alternates: { canonical: `${SITE}/models` },
};

const BRANDS = [["Lenovo", "Lenovo ThinkPad"], ["Dell", "Dell Latitude, Precision and Pro Max"], ["HP", "HP EliteBook and Elite x360"], ["Microsoft", "Microsoft Surface"], ["Apple", "iMac and MacBook Pro"]] as const;
const MORE_RAM = { yes: "Yes", no: "No, it's built in", depends: "Depends on the version" } as const;

// The questions below are about laptops you can open up, so Macs are left out of the answers.
const PCS = MODEL_GUIDES.filter((g) => g.brand !== "Apple");
const names = (list: ModelGuide[]) => list.map((g) => g.name).join(", ");
const where = (test: (g: ModelGuide) => boolean) => names(PCS.filter(test));

// Every answer is worked out from the checked facts in model-guides.ts, so it stays right when a model is added.
const FAQ: [string, string][] = [
  ["Which of these laptops can take more RAM?", `${where((g) => g.ramUpgradable === "yes")}. For the ${where((g) => g.ramUpgradable === "depends")}, it depends on which version you have.`],
  ["Which ones have memory you can't change?", `${where((g) => g.ramUpgradable === "no")}. The memory is built in, so pick the size you need when you buy. You can still fit a bigger SSD.`],
  ["Which ones have two SSD slots?", `${where((g) => g.ssd.startsWith("2 "))}. The ${where((g) => g.ssd.startsWith("1 or 2 "))} has one or two, depending on its graphics card.`],
  ["Which ones charge with USB-C?", `${where((g) => g.charger.includes("USB-C"))}. Check the watts in the table too, because a weak charger will be slow or won't keep up.`],
  ["How do I find out which model I have?", "Turn the laptop over and look for the label. You can also open Settings, System, About in Windows. If you're not sure, send us a picture of the label and we'll tell you."],
  ["My laptop isn't on this list. Can you still help?", "Yes. Send us a picture of the label and tell us what you'd like it to do better. We'll check what fits, and you get a price before any work starts."],
];

export default function ModelsIndex() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: TITLE, url: `${SITE}/models`, inLanguage: "en-CA", publisher: { "@id": `${SITE}/#organization` },
      mainEntity: { "@type": "ItemList", numberOfItems: MODEL_GUIDES.length, itemListElement: MODEL_GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/models/${g.slug}`, name: `${g.name} specs` })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Laptop specs", item: `${SITE}/models` }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used mg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
        <h1>How much RAM can your laptop take?</h1>
        <p className="gd-dek">Find your ThinkPad, Dell, HP, Surface or Mac below. You&apos;ll see the most memory it can take, its SSD slots, the charger it needs and what it weighs. We took these from each maker&apos;s own documents.</p>
        <p className="us-help"><Link className="tg-btn" href="/repairs/ssd-ram-upgrade-toronto#ask">Ask about an upgrade</Link><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
        <nav className="us-links mg-jump" aria-label="Jump to a brand"><a href="#lenovo">ThinkPad</a><a href="#dell">Dell</a><a href="#hp">HP</a><a href="#microsoft">Surface</a><a href="#apple">Mac</a></nav>
      </header>
      {BRANDS.map(([brand, label]) => (
        <section key={brand} className="shell mg-specs" id={brand.toLowerCase()}>
          <h2>{label} specs</h2>
          <div className="gd-table">
            <table>
              <thead><tr><th scope="col">Model</th><th scope="col">Max RAM</th><th scope="col">Can you add RAM?</th><th scope="col">SSD slots</th><th scope="col">Charger</th><th scope="col">Weight</th></tr></thead>
              <tbody>{MODEL_GUIDES.filter((g) => g.brand === brand).map((g) => {
                const here = shopItems.some((i) => i.stock !== 0 && g.match.test(i.name));
                return (
                  <tr key={g.slug}>
                    <th scope="row"><Link href={`/models/${g.slug}`}>{g.name}</Link>{here && <Link className="mg-here" href={`/models/${g.slug}#stock`}>In stock</Link>}</th>
                    <td data-l="Max RAM">{g.ram}</td>
                    <td data-l="Can you add RAM?">{MORE_RAM[g.ramUpgradable]}</td>
                    <td data-l="SSD slots">{g.ssd}</td>
                    <td data-l="Charger">{g.charger}</td>
                    <td data-l="Weight">{g.weight}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </section>
      ))}
      <section className="shell us-more" id="compare">
        <div className="kick"><span>Can&apos;t decide between two?</span></div>
        <div className="us-links">
          {MODEL_COMPARES.map((c) => <Link key={c.slug} href={`/models/compare/${c.slug}`}>{c.short}</Link>)}
          <Link href="/blog/thinkpad-t14-vs-x13">ThinkPad T14 vs X13</Link>
          <Link href="/blog/used-surface-pro-buying-guide">Every Surface Pro compared</Link>
        </div>
      </section>
      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="shell us-more">
        <div className="kick"><span>Where to next?</span></div>
        <div className="us-links">
          <Link href="/repairs/ssd-ram-upgrade-toronto">SSD and RAM upgrades</Link>
          <Link href="/repair-or-replace">Repair it or replace it?</Link>
          <Link href="/used">Used laptops in Toronto</Link>
          <Link href="/linux-laptops">Linux-ready laptops</Link>
          <Link href="/used/used-thinkpad-toronto">Used ThinkPads</Link>
          <Link href="/used/used-dell-laptops-toronto">Used Dell laptops</Link>
          <Link href="/used/surface-pro-toronto">Used Surface Pro</Link>
        </div>
        <p className="mag-note">Versions of the same model can differ, so we check yours before any upgrade. Toronto Gadgets is an independent shop, not affiliated with Lenovo, Dell, HP, Microsoft or Apple.</p>
      </section>
    </div>
  );
}
