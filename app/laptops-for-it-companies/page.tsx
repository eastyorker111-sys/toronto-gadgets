import Link from "next/link";
import BusinessPage, { businessMetadata, type BusinessCopy } from "../components/BusinessPage";
import ProductCard from "../shop/ProductCard";
import CompareTray from "../compare/CompareTray";
import { groupByModel, shopItems } from "../lib/shop";
// @ts-ignore plain JS module shared with the tests
import { isLaptop, readSpecs } from "../../shop/specs.mjs";
import "../shop/shop.css";
import "../shop/tools.css";

const copy: BusinessCopy = {
  path: "/laptops-for-it-companies",
  crumb: "For IT companies",
  title: "Tested Business Laptops for IT Companies & MSPs in Toronto | Toronto Gadgets",
  shareTitle: "Tested laptops for your clients",
  description: "IT company or MSP in Toronto? Tested ThinkPad, Latitude, Precision and EliteBook laptops for your clients, with grades, specs, a PDF quote and shipping across Canada.",
  h1: <>Your client needs a laptop. <em className="it">We have it tested.</em></>,
  dek: "For IT companies, MSPs and consultants. Your name is on the line when you hand a client a laptop. We do the checking, tell you the real condition, and give you a quote you can work from.",
  cta: "Tell us what you need",
  second: { href: "/quote", label: "Get a PDF quote now" },
  art: [{ src: "/repairs/laptop.webp", width: 720, height: 466 }, { src: "/tg-cut/p53.webp", width: 592, height: 458 }],
  say: ["I need 3 laptops with 32 GB.", "Here's what we have."],
  form: {
    topic: "IT company needs laptops",
    heading: "What does your client need?",
    picks: [
      { label: "How many laptops?", options: ["1 or 2", "3 to 10", "11 to 25", "More than 25"] },
      { label: "Memory, at least?", options: ["16 GB", "32 GB", "64 GB", "Not sure"] },
      { label: "Which brands work for you?", options: ["Lenovo", "Dell", "HP", "Microsoft Surface", "Any"], many: true },
      { label: "Used or new?", options: ["Used is fine", "Open box or new", "Show me both"] },
    ],
    askLabel: "Anything else we should match? (optional)",
    askHint: "3 laptops for a law office, 14 inch, Windows 11 Pro, i5 or better, about $700 each.",
    org: "Your name and company",
    done: "We'll look at what's here and what we can find.",
  },
  hello: "Hi Toronto Gadgets, I work for an IT company and need laptops for a client: ",
  mailSubject: "Laptops for a client",
  mailHint: "Attach your client's list or specs",
  place: "Pick up here, or we ship across Canada",
  steps: [
    ["Tell us the specs", "Memory, screen size, processor, Windows version and budget. Or pick from our live stock yourself."],
    ["Get a written quote", "A dated PDF with each laptop's specs, condition and price, and the tax on its own line."],
    ["We test and pack", "Screen, keyboard, battery, ports and Wi-Fi, checked by hand."],
    ["Pick up or ship", "Collect in East York, or we ship with tracking, to you or to your client."],
  ],
  faq: [
    ["Do IT companies get a lower price?", "The prices on our website are the prices for everyone. Buying several at once? Send us the list and we'll quote the whole order."],
    ["Can I get ten of the same laptop?", "Ask us. We often have one or two of a model at a time. We'll tell you what's here now and what we can find before you promise anything to your client."],
    ["Are they locked to an old company?", "That's the right question to ask about any used laptop. If you're going to enrol them, tell us before you order and we'll check that laptop for a BIOS password and a company sign-in."],
    ["Which Windows do they have?", "It's different from one laptop to the next. If your client needs Windows 11 Pro, put it in your request and we'll only quote laptops that have it."],
    ["What about the battery?", "Our grades tell you about the battery too. Want the number for one laptop? Ask us and we'll read it for you."],
    ["What warranty do you give?", "15 days, ours. If a laptop has a major defect, tell us within 15 days and we'll repair it, replace it or refund you. So set it up and test it as soon as you get it."],
    ["Can you add memory or a bigger SSD first?", "On many models, yes. Tell us what you need and we'll put it in the quote. Some thin laptops have memory that can't be changed, and we'll tell you which."],
    ["Can you repair our clients' laptops?", "Yes. Send us the model and what's wrong, and you get a price before any work starts. You keep looking after the client, we do the hardware."],
    ["I'd rather just send my client to you.", "That works too. Ask for a partner link, and when someone you send buys, we know it came from you."],
  ],
  note: "Toronto Gadgets is an independent reseller, not affiliated with the brands we sell.",
  service: { name: "Tested business laptops for IT companies", type: "Business laptop supply", audience: "IT companies and managed service providers", areaServed: { "@type": "Country", name: "Canada" } },
  doors: [
    { href: "/partners", h: "Rather send them to us?", p: "Get your own link to our shop.", cta: "Partner links", art: { src: "/tg-cut/hub.webp", width: 720, height: 683 } },
    { href: "/sell-laptops-toronto", h: "Client replacing old ones?", p: "We buy them, wipe the drives and give a certificate.", cta: "Sell old computers", art: { src: "/tg-cut/lat.webp", width: 720, height: 468 } },
  ],
};

export const metadata = businessMetadata(copy);

// Laptops a client can be given today: in stock, 16 GB or more, lowest price first.
const laptops = shopItems.filter((i) => isLaptop(i) && i.stock > 0 && (readSpecs(i).ram ?? 0) >= 16);
const groups = groupByModel(laptops).sort((a, b) => a.items[0].price - b.items[0].price).slice(0, 8);

export default function ItCompaniesPage() {
  return (
    <BusinessPage copy={copy}>
      {groups.length > 0 && (
        <section className="shell gd-shop" id="stock">
          <div className="kick"><span>Here now, with 16 GB or more</span><Link href="/shop?dept=computers">See all computers →</Link></div>
          <div className="product-grid">{groups.map(({ key, items }) => <ProductCard key={key} p={items[0]} options={items} />)}</div>
          <p className="bp-note">Checking a model first? Our <Link href="/models">laptop specs</Link> list the memory limit, SSD slots and charger for each one, and <Link href="/blog/tested-and-used-grades-explained">our grades</Link> say what Excellent, Good and Fair mean.</p>
        </section>
      )}
      <CompareTray />
    </BusinessPage>
  );
}
